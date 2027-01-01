#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pasi_psoriases::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub head_area: Option<i32>,
    pub head_severity_sum: Option<i32>,
    pub upper_area: Option<i32>,
    pub upper_severity_sum: Option<i32>,
    pub trunk_area: Option<i32>,
    pub trunk_severity_sum: Option<i32>,
    pub lower_area: Option<i32>,
    pub lower_severity_sum: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO pasi_psoriases (status, patient_identifier, assessed_at, care_setting, head_area, head_severity_sum, upper_area, upper_severity_sum, trunk_area, trunk_severity_sum, lower_area, lower_severity_sum, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.head_area)
        .bind(self.head_severity_sum)
        .bind(self.upper_area)
        .bind(self.upper_severity_sum)
        .bind(self.trunk_area)
        .bind(self.trunk_severity_sum)
        .bind(self.lower_area)
        .bind(self.lower_severity_sum)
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
            "UPDATE pasi_psoriases SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, head_area = $6, head_severity_sum = $7, upper_area = $8, upper_severity_sum = $9, trunk_area = $10, trunk_severity_sum = $11, lower_area = $12, lower_severity_sum = $13, clinical_notes = $14, patient_id = $15, clinician_id = $16, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.head_area)
        .bind(self.head_severity_sum)
        .bind(self.upper_area)
        .bind(self.upper_severity_sum)
        .bind(self.trunk_area)
        .bind(self.trunk_severity_sum)
        .bind(self.lower_area)
        .bind(self.lower_severity_sum)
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
    pub head_area: PatchNullable<i32>,
    #[serde(default)]
    pub head_severity_sum: PatchNullable<i32>,
    #[serde(default)]
    pub upper_area: PatchNullable<i32>,
    #[serde(default)]
    pub upper_severity_sum: PatchNullable<i32>,
    #[serde(default)]
    pub trunk_area: PatchNullable<i32>,
    #[serde(default)]
    pub trunk_severity_sum: PatchNullable<i32>,
    #[serde(default)]
    pub lower_area: PatchNullable<i32>,
    #[serde(default)]
    pub lower_severity_sum: PatchNullable<i32>,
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
            head_area: self.head_area.apply(current.head_area),
            head_severity_sum: self.head_severity_sum.apply(current.head_severity_sum),
            upper_area: self.upper_area.apply(current.upper_area),
            upper_severity_sum: self.upper_severity_sum.apply(current.upper_severity_sum),
            trunk_area: self.trunk_area.apply(current.trunk_area),
            trunk_severity_sum: self.trunk_severity_sum.apply(current.trunk_severity_sum),
            lower_area: self.lower_area.apply(current.lower_area),
            lower_severity_sum: self.lower_severity_sum.apply(current.lower_severity_sum),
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
        .prefix("api/pasi-psoriasis-area-and-severity-index/pasi_psoriases/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
