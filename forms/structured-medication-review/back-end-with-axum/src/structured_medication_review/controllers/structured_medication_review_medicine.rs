#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::structured_medication_review_medicines::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub structured_medication_review_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub drug_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub form_strength: String,
    #[validate(length(max = TEXT_MAX))]
    pub dose_regimen: String,
    #[validate(length(max = TEXT_MAX))]
    pub indication: String,
    pub indication_recorded: String,
    pub is_regular: String,
    pub is_high_risk: String,
    pub high_risk_class: String,
    pub adherence: String,
    pub anticholinergic_burden_points: Option<i32>,
    pub monitoring_required: String,
    pub monitoring_up_to_date: String,
    pub deprescribing_candidate: String,
    #[validate(length(max = TEXT_MAX))]
    pub stopp_criterion: String,
    #[validate(length(max = TEXT_MAX))]
    pub start_criterion: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO structured_medication_review_medicines \
            (structured_medication_review_id, drug_name, form_strength, dose_regimen, \
            indication, indication_recorded, is_regular, is_high_risk, high_risk_class, \
            adherence, anticholinergic_burden_points, monitoring_required, \
            monitoring_up_to_date, deprescribing_candidate, stopp_criterion, start_criterion) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) \
            RETURNING *",
        )
        .bind(self.structured_medication_review_id)
        .bind(&self.drug_name)
        .bind(&self.form_strength)
        .bind(&self.dose_regimen)
        .bind(&self.indication)
        .bind(&self.indication_recorded)
        .bind(&self.is_regular)
        .bind(&self.is_high_risk)
        .bind(&self.high_risk_class)
        .bind(&self.adherence)
        .bind(self.anticholinergic_burden_points)
        .bind(&self.monitoring_required)
        .bind(&self.monitoring_up_to_date)
        .bind(&self.deprescribing_candidate)
        .bind(&self.stopp_criterion)
        .bind(&self.start_criterion)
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
            "UPDATE structured_medication_review_medicines SET \
            structured_medication_review_id = $2, drug_name = $3, form_strength = $4, \
            dose_regimen = $5, indication = $6, indication_recorded = $7, is_regular = \
            $8, is_high_risk = $9, high_risk_class = $10, adherence = $11, \
            anticholinergic_burden_points = $12, monitoring_required = $13, \
            monitoring_up_to_date = $14, deprescribing_candidate = $15, stopp_criterion \
            = $16, start_criterion = $17, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.structured_medication_review_id)
        .bind(&self.drug_name)
        .bind(&self.form_strength)
        .bind(&self.dose_regimen)
        .bind(&self.indication)
        .bind(&self.indication_recorded)
        .bind(&self.is_regular)
        .bind(&self.is_high_risk)
        .bind(&self.high_risk_class)
        .bind(&self.adherence)
        .bind(self.anticholinergic_burden_points)
        .bind(&self.monitoring_required)
        .bind(&self.monitoring_up_to_date)
        .bind(&self.deprescribing_candidate)
        .bind(&self.stopp_criterion)
        .bind(&self.start_criterion)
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
    pub structured_medication_review_id: PatchValue<Uuid>,
    #[serde(default)]
    pub drug_name: PatchValue<String>,
    #[serde(default)]
    pub form_strength: PatchValue<String>,
    #[serde(default)]
    pub dose_regimen: PatchValue<String>,
    #[serde(default)]
    pub indication: PatchValue<String>,
    #[serde(default)]
    pub indication_recorded: PatchValue<String>,
    #[serde(default)]
    pub is_regular: PatchValue<String>,
    #[serde(default)]
    pub is_high_risk: PatchValue<String>,
    #[serde(default)]
    pub high_risk_class: PatchValue<String>,
    #[serde(default)]
    pub adherence: PatchValue<String>,
    #[serde(default)]
    pub anticholinergic_burden_points: PatchNullable<i32>,
    #[serde(default)]
    pub monitoring_required: PatchValue<String>,
    #[serde(default)]
    pub monitoring_up_to_date: PatchValue<String>,
    #[serde(default)]
    pub deprescribing_candidate: PatchValue<String>,
    #[serde(default)]
    pub stopp_criterion: PatchValue<String>,
    #[serde(default)]
    pub start_criterion: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            structured_medication_review_id: self.structured_medication_review_id.apply(current.structured_medication_review_id),
            drug_name: self.drug_name.apply(current.drug_name),
            form_strength: self.form_strength.apply(current.form_strength),
            dose_regimen: self.dose_regimen.apply(current.dose_regimen),
            indication: self.indication.apply(current.indication),
            indication_recorded: self.indication_recorded.apply(current.indication_recorded),
            is_regular: self.is_regular.apply(current.is_regular),
            is_high_risk: self.is_high_risk.apply(current.is_high_risk),
            high_risk_class: self.high_risk_class.apply(current.high_risk_class),
            adherence: self.adherence.apply(current.adherence),
            anticholinergic_burden_points: self.anticholinergic_burden_points.apply(current.anticholinergic_burden_points),
            monitoring_required: self.monitoring_required.apply(current.monitoring_required),
            monitoring_up_to_date: self.monitoring_up_to_date.apply(current.monitoring_up_to_date),
            deprescribing_candidate: self.deprescribing_candidate.apply(current.deprescribing_candidate),
            stopp_criterion: self.stopp_criterion.apply(current.stopp_criterion),
            start_criterion: self.start_criterion.apply(current.start_criterion),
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
        .prefix("api/structured-medication-review/structured_medication_review_medicines/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
