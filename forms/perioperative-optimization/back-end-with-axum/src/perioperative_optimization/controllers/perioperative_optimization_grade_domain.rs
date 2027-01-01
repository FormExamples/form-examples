#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::perioperative_optimization_grade_domains::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub perioperative_optimization_grade_id: Uuid,
    pub domain: String,
    pub status: String,
    pub triggered: bool,
    pub lead_time_weeks: i32,
    pub weeks_shortfall: Option<i32>,
    pub rule_id: String,
    pub finding: String,
    pub intervention: String,
    pub intervention_started: bool,
    pub referral_made: bool,
    pub target_value: String,
    #[validate(custom(function = "plausible_date"))]
    pub start_date: Option<Date>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO perioperative_optimization_grade_domains \
            (perioperative_optimization_grade_id, domain, status, triggered, \
            lead_time_weeks, weeks_shortfall, rule_id, finding, intervention, \
            intervention_started, referral_made, target_value, start_date) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *",
        )
        .bind(self.perioperative_optimization_grade_id)
        .bind(&self.domain)
        .bind(&self.status)
        .bind(self.triggered)
        .bind(self.lead_time_weeks)
        .bind(self.weeks_shortfall)
        .bind(&self.rule_id)
        .bind(&self.finding)
        .bind(&self.intervention)
        .bind(self.intervention_started)
        .bind(self.referral_made)
        .bind(&self.target_value)
        .bind(self.start_date)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE perioperative_optimization_grade_domains SET \
            perioperative_optimization_grade_id = $2, domain = $3, status = $4, \
            triggered = $5, lead_time_weeks = $6, weeks_shortfall = $7, rule_id = $8, \
            finding = $9, intervention = $10, intervention_started = $11, referral_made \
            = $12, target_value = $13, start_date = $14, updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.perioperative_optimization_grade_id)
        .bind(&self.domain)
        .bind(&self.status)
        .bind(self.triggered)
        .bind(self.lead_time_weeks)
        .bind(self.weeks_shortfall)
        .bind(&self.rule_id)
        .bind(&self.finding)
        .bind(&self.intervention)
        .bind(self.intervention_started)
        .bind(self.referral_made)
        .bind(&self.target_value)
        .bind(self.start_date)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub perioperative_optimization_grade_id: PatchValue<Uuid>,
    #[serde(default)]
    pub domain: PatchValue<String>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub triggered: PatchValue<bool>,
    #[serde(default)]
    pub lead_time_weeks: PatchValue<i32>,
    #[serde(default)]
    pub weeks_shortfall: PatchNullable<i32>,
    #[serde(default)]
    pub rule_id: PatchValue<String>,
    #[serde(default)]
    pub finding: PatchValue<String>,
    #[serde(default)]
    pub intervention: PatchValue<String>,
    #[serde(default)]
    pub intervention_started: PatchValue<bool>,
    #[serde(default)]
    pub referral_made: PatchValue<bool>,
    #[serde(default)]
    pub target_value: PatchValue<String>,
    #[serde(default)]
    pub start_date: PatchNullable<Date>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            perioperative_optimization_grade_id: self.perioperative_optimization_grade_id.apply(current.perioperative_optimization_grade_id),
            domain: self.domain.apply(current.domain),
            status: self.status.apply(current.status),
            triggered: self.triggered.apply(current.triggered),
            lead_time_weeks: self.lead_time_weeks.apply(current.lead_time_weeks),
            weeks_shortfall: self.weeks_shortfall.apply(current.weeks_shortfall),
            rule_id: self.rule_id.apply(current.rule_id),
            finding: self.finding.apply(current.finding),
            intervention: self.intervention.apply(current.intervention),
            intervention_started: self.intervention_started.apply(current.intervention_started),
            referral_made: self.referral_made.apply(current.referral_made),
            target_value: self.target_value.apply(current.target_value),
            start_date: self.start_date.apply(current.start_date),
        }
    }
}

#[debug_handler]
pub async fn merge_patch(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(patch): Json<PatchParams>,
) -> Result<Response> {
    // Write only over the row that was read. If another write got there first,
    // read again and reapply, so that concurrent patches do not undo each other.
    for _ in 0..PATCH_ATTEMPTS {
        let existing = load_item(&ctx, id).await?;
        let read_at = existing.updated_at;
        let merged = patch.clone().apply_to(existing);
        merged.validate().map_err(|e| unprocessable(&e))?;
        if let Some(item) = merged.update(&db(&ctx), id, Some(read_at)).await? {
            return format::json(item);
        }
    }
    Err(concurrent_write())
}

#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/perioperative-optimization/perioperative_optimization_grade_domains/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
