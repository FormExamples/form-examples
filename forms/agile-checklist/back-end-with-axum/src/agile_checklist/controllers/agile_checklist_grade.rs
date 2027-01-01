#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::agile_checklist_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub agile_checklist_id: Uuid,
    pub answered_count: i32,
    pub teams_yes_count: i32,
    pub teams_applicable_count: i32,
    #[validate(range(min = -999.99, max = 999.99))]
    pub teams_percent: Option<f64>,
    pub stakeholders_yes_count: i32,
    pub stakeholders_applicable_count: i32,
    #[validate(range(min = -999.99, max = 999.99))]
    pub stakeholders_percent: Option<f64>,
    pub practices_yes_count: i32,
    pub practices_applicable_count: i32,
    #[validate(range(min = -999.99, max = 999.99))]
    pub practices_percent: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub overall_percent: Option<f64>,
    pub teams_band: String,
    pub stakeholders_band: String,
    pub practices_band: String,
    pub maturity: String,
    pub top_action_1: String,
    pub top_action_2: String,
    pub top_action_3: String,
    #[validate(length(max = TEXT_MAX))]
    pub coach_notes: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO agile_checklist_grades (agile_checklist_id, answered_count, \
            teams_yes_count, teams_applicable_count, teams_percent, \
            stakeholders_yes_count, stakeholders_applicable_count, stakeholders_percent, \
            practices_yes_count, practices_applicable_count, practices_percent, \
            overall_percent, teams_band, stakeholders_band, practices_band, maturity, \
            top_action_1, top_action_2, top_action_3, coach_notes, signed_at, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, COALESCE($23, \
            FALSE), COALESCE($24, '[]')) RETURNING *",
        )
        .bind(self.agile_checklist_id)
        .bind(self.answered_count)
        .bind(self.teams_yes_count)
        .bind(self.teams_applicable_count)
        .bind(self.teams_percent)
        .bind(self.stakeholders_yes_count)
        .bind(self.stakeholders_applicable_count)
        .bind(self.stakeholders_percent)
        .bind(self.practices_yes_count)
        .bind(self.practices_applicable_count)
        .bind(self.practices_percent)
        .bind(self.overall_percent)
        .bind(&self.teams_band)
        .bind(&self.stakeholders_band)
        .bind(&self.practices_band)
        .bind(&self.maturity)
        .bind(&self.top_action_1)
        .bind(&self.top_action_2)
        .bind(&self.top_action_3)
        .bind(&self.coach_notes)
        .bind(self.signed_at)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
            "UPDATE agile_checklist_grades SET agile_checklist_id = $2, answered_count = \
            $3, teams_yes_count = $4, teams_applicable_count = $5, teams_percent = $6, \
            stakeholders_yes_count = $7, stakeholders_applicable_count = $8, \
            stakeholders_percent = $9, practices_yes_count = $10, \
            practices_applicable_count = $11, practices_percent = $12, overall_percent = \
            $13, teams_band = $14, stakeholders_band = $15, practices_band = $16, \
            maturity = $17, top_action_1 = $18, top_action_2 = $19, top_action_3 = $20, \
            coach_notes = $21, signed_at = $22, graded_at = $23, provisional = \
            COALESCE($24, provisional), missing_items = COALESCE($25, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($26::timestamptz IS NULL OR updated_at = $26) RETURNING *",
        )
        .bind(id)
        .bind(self.agile_checklist_id)
        .bind(self.answered_count)
        .bind(self.teams_yes_count)
        .bind(self.teams_applicable_count)
        .bind(self.teams_percent)
        .bind(self.stakeholders_yes_count)
        .bind(self.stakeholders_applicable_count)
        .bind(self.stakeholders_percent)
        .bind(self.practices_yes_count)
        .bind(self.practices_applicable_count)
        .bind(self.practices_percent)
        .bind(self.overall_percent)
        .bind(&self.teams_band)
        .bind(&self.stakeholders_band)
        .bind(&self.practices_band)
        .bind(&self.maturity)
        .bind(&self.top_action_1)
        .bind(&self.top_action_2)
        .bind(&self.top_action_3)
        .bind(&self.coach_notes)
        .bind(self.signed_at)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
    pub agile_checklist_id: PatchValue<Uuid>,
    #[serde(default)]
    pub answered_count: PatchValue<i32>,
    #[serde(default)]
    pub teams_yes_count: PatchValue<i32>,
    #[serde(default)]
    pub teams_applicable_count: PatchValue<i32>,
    #[serde(default)]
    pub teams_percent: PatchNullable<f64>,
    #[serde(default)]
    pub stakeholders_yes_count: PatchValue<i32>,
    #[serde(default)]
    pub stakeholders_applicable_count: PatchValue<i32>,
    #[serde(default)]
    pub stakeholders_percent: PatchNullable<f64>,
    #[serde(default)]
    pub practices_yes_count: PatchValue<i32>,
    #[serde(default)]
    pub practices_applicable_count: PatchValue<i32>,
    #[serde(default)]
    pub practices_percent: PatchNullable<f64>,
    #[serde(default)]
    pub overall_percent: PatchNullable<f64>,
    #[serde(default)]
    pub teams_band: PatchValue<String>,
    #[serde(default)]
    pub stakeholders_band: PatchValue<String>,
    #[serde(default)]
    pub practices_band: PatchValue<String>,
    #[serde(default)]
    pub maturity: PatchValue<String>,
    #[serde(default)]
    pub top_action_1: PatchValue<String>,
    #[serde(default)]
    pub top_action_2: PatchValue<String>,
    #[serde(default)]
    pub top_action_3: PatchValue<String>,
    #[serde(default)]
    pub coach_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            agile_checklist_id: self.agile_checklist_id.apply(current.agile_checklist_id),
            answered_count: self.answered_count.apply(current.answered_count),
            teams_yes_count: self.teams_yes_count.apply(current.teams_yes_count),
            teams_applicable_count: self.teams_applicable_count.apply(current.teams_applicable_count),
            teams_percent: self.teams_percent.apply(current.teams_percent),
            stakeholders_yes_count: self.stakeholders_yes_count.apply(current.stakeholders_yes_count),
            stakeholders_applicable_count: self.stakeholders_applicable_count.apply(current.stakeholders_applicable_count),
            stakeholders_percent: self.stakeholders_percent.apply(current.stakeholders_percent),
            practices_yes_count: self.practices_yes_count.apply(current.practices_yes_count),
            practices_applicable_count: self.practices_applicable_count.apply(current.practices_applicable_count),
            practices_percent: self.practices_percent.apply(current.practices_percent),
            overall_percent: self.overall_percent.apply(current.overall_percent),
            teams_band: self.teams_band.apply(current.teams_band),
            stakeholders_band: self.stakeholders_band.apply(current.stakeholders_band),
            practices_band: self.practices_band.apply(current.practices_band),
            maturity: self.maturity.apply(current.maturity),
            top_action_1: self.top_action_1.apply(current.top_action_1),
            top_action_2: self.top_action_2.apply(current.top_action_2),
            top_action_3: self.top_action_3.apply(current.top_action_3),
            coach_notes: self.coach_notes.apply(current.coach_notes),
            signed_at: self.signed_at.apply(current.signed_at),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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
        .prefix("api/agile-checklist/agile_checklist_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
