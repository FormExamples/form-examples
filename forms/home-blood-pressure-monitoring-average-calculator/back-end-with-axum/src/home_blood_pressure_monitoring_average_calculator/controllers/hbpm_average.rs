#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hbpm_averages::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub day2_sbp: Option<i32>,
    pub day2_dbp: Option<i32>,
    pub day3_sbp: Option<i32>,
    pub day3_dbp: Option<i32>,
    pub day4_sbp: Option<i32>,
    pub day4_dbp: Option<i32>,
    pub day5_sbp: Option<i32>,
    pub day5_dbp: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO hbpm_averages (status, patient_identifier, assessed_at, care_setting, day2_sbp, day2_dbp, day3_sbp, day3_dbp, day4_sbp, day4_dbp, day5_sbp, day5_dbp, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.day2_sbp)
        .bind(self.day2_dbp)
        .bind(self.day3_sbp)
        .bind(self.day3_dbp)
        .bind(self.day4_sbp)
        .bind(self.day4_dbp)
        .bind(self.day5_sbp)
        .bind(self.day5_dbp)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .fetch_one(db)
        .await
    }

    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE hbpm_averages SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, day2_sbp = $6, day2_dbp = $7, day3_sbp = $8, day3_dbp = $9, day4_sbp = $10, day4_dbp = $11, day5_sbp = $12, day5_dbp = $13, clinical_notes = $14, patient_id = $15, clinician_id = $16, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.day2_sbp)
        .bind(self.day2_dbp)
        .bind(self.day3_sbp)
        .bind(self.day3_dbp)
        .bind(self.day4_sbp)
        .bind(self.day4_dbp)
        .bind(self.day5_sbp)
        .bind(self.day5_dbp)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub day2_sbp: PatchNullable<i32>,
    #[serde(default)]
    pub day2_dbp: PatchNullable<i32>,
    #[serde(default)]
    pub day3_sbp: PatchNullable<i32>,
    #[serde(default)]
    pub day3_dbp: PatchNullable<i32>,
    #[serde(default)]
    pub day4_sbp: PatchNullable<i32>,
    #[serde(default)]
    pub day4_dbp: PatchNullable<i32>,
    #[serde(default)]
    pub day5_sbp: PatchNullable<i32>,
    #[serde(default)]
    pub day5_dbp: PatchNullable<i32>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            day2_sbp: self.day2_sbp.apply(current.day2_sbp),
            day2_dbp: self.day2_dbp.apply(current.day2_dbp),
            day3_sbp: self.day3_sbp.apply(current.day3_sbp),
            day3_dbp: self.day3_dbp.apply(current.day3_dbp),
            day4_sbp: self.day4_sbp.apply(current.day4_sbp),
            day4_dbp: self.day4_dbp.apply(current.day4_dbp),
            day5_sbp: self.day5_sbp.apply(current.day5_sbp),
            day5_dbp: self.day5_dbp.apply(current.day5_dbp),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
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
        .prefix("api/home-blood-pressure-monitoring-average-calculator/hbpm_averages/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
