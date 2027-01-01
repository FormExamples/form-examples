#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::glasgow_coma_scales::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub assessor_name: String,
    pub assessor_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub setting: String,
    #[validate(length(max = TEXT_MAX))]
    pub reason: String,
    pub intubated: String,
    pub sedated: String,
    pub paralysed: String,
    pub eye_response: String,
    #[validate(length(max = TEXT_MAX))]
    pub eye_not_testable_reason: String,
    pub verbal_response: String,
    #[validate(length(max = TEXT_MAX))]
    pub verbal_not_testable_reason: String,
    pub motor_response: String,
    #[validate(length(max = TEXT_MAX))]
    pub motor_not_testable_reason: String,
    pub left_pupil_reactivity: String,
    pub right_pupil_reactivity: String,
    #[validate(range(min = -99.9, max = 99.9))]
    pub left_pupil_size_mm: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub right_pupil_size_mm: Option<f64>,
    pub previous_total: Option<i32>,
    pub previous_motor_score: Option<i32>,
    pub previous_assessed_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO glasgow_coma_scales (patient_id, clinician_id, assessor_name, \
            assessor_role, assessed_at, setting, reason, intubated, sedated, paralysed, \
            eye_response, eye_not_testable_reason, verbal_response, \
            verbal_not_testable_reason, motor_response, motor_not_testable_reason, \
            left_pupil_reactivity, right_pupil_reactivity, left_pupil_size_mm, \
            right_pupil_size_mm, previous_total, previous_motor_score, previous_assessed_at, \
            clinical_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.assessor_name)
        .bind(&self.assessor_role)
        .bind(self.assessed_at)
        .bind(&self.setting)
        .bind(&self.reason)
        .bind(&self.intubated)
        .bind(&self.sedated)
        .bind(&self.paralysed)
        .bind(&self.eye_response)
        .bind(&self.eye_not_testable_reason)
        .bind(&self.verbal_response)
        .bind(&self.verbal_not_testable_reason)
        .bind(&self.motor_response)
        .bind(&self.motor_not_testable_reason)
        .bind(&self.left_pupil_reactivity)
        .bind(&self.right_pupil_reactivity)
        .bind(self.left_pupil_size_mm)
        .bind(self.right_pupil_size_mm)
        .bind(self.previous_total)
        .bind(self.previous_motor_score)
        .bind(self.previous_assessed_at)
        .bind(&self.clinical_note)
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
            "UPDATE glasgow_coma_scales SET patient_id = $2, clinician_id = $3, \
            assessor_name = $4, assessor_role = $5, assessed_at = $6, setting = $7, \
            reason = $8, intubated = $9, sedated = $10, paralysed = $11, eye_response = \
            $12, eye_not_testable_reason = $13, verbal_response = $14, \
            verbal_not_testable_reason = $15, motor_response = $16, \
            motor_not_testable_reason = $17, left_pupil_reactivity = $18, \
            right_pupil_reactivity = $19, left_pupil_size_mm = $20, right_pupil_size_mm \
            = $21, previous_total = $22, previous_motor_score = $23, \
            previous_assessed_at = $24, clinical_note = $25, updated_at = now() WHERE id \
            = $1 AND deleted_at IS NULL AND ($26::timestamptz IS NULL OR updated_at = $26) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.assessor_name)
        .bind(&self.assessor_role)
        .bind(self.assessed_at)
        .bind(&self.setting)
        .bind(&self.reason)
        .bind(&self.intubated)
        .bind(&self.sedated)
        .bind(&self.paralysed)
        .bind(&self.eye_response)
        .bind(&self.eye_not_testable_reason)
        .bind(&self.verbal_response)
        .bind(&self.verbal_not_testable_reason)
        .bind(&self.motor_response)
        .bind(&self.motor_not_testable_reason)
        .bind(&self.left_pupil_reactivity)
        .bind(&self.right_pupil_reactivity)
        .bind(self.left_pupil_size_mm)
        .bind(self.right_pupil_size_mm)
        .bind(self.previous_total)
        .bind(self.previous_motor_score)
        .bind(self.previous_assessed_at)
        .bind(&self.clinical_note)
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
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub assessor_name: PatchValue<String>,
    #[serde(default)]
    pub assessor_role: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub setting: PatchValue<String>,
    #[serde(default)]
    pub reason: PatchValue<String>,
    #[serde(default)]
    pub intubated: PatchValue<String>,
    #[serde(default)]
    pub sedated: PatchValue<String>,
    #[serde(default)]
    pub paralysed: PatchValue<String>,
    #[serde(default)]
    pub eye_response: PatchValue<String>,
    #[serde(default)]
    pub eye_not_testable_reason: PatchValue<String>,
    #[serde(default)]
    pub verbal_response: PatchValue<String>,
    #[serde(default)]
    pub verbal_not_testable_reason: PatchValue<String>,
    #[serde(default)]
    pub motor_response: PatchValue<String>,
    #[serde(default)]
    pub motor_not_testable_reason: PatchValue<String>,
    #[serde(default)]
    pub left_pupil_reactivity: PatchValue<String>,
    #[serde(default)]
    pub right_pupil_reactivity: PatchValue<String>,
    #[serde(default)]
    pub left_pupil_size_mm: PatchNullable<f64>,
    #[serde(default)]
    pub right_pupil_size_mm: PatchNullable<f64>,
    #[serde(default)]
    pub previous_total: PatchNullable<i32>,
    #[serde(default)]
    pub previous_motor_score: PatchNullable<i32>,
    #[serde(default)]
    pub previous_assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            assessor_name: self.assessor_name.apply(current.assessor_name),
            assessor_role: self.assessor_role.apply(current.assessor_role),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            setting: self.setting.apply(current.setting),
            reason: self.reason.apply(current.reason),
            intubated: self.intubated.apply(current.intubated),
            sedated: self.sedated.apply(current.sedated),
            paralysed: self.paralysed.apply(current.paralysed),
            eye_response: self.eye_response.apply(current.eye_response),
            eye_not_testable_reason: self.eye_not_testable_reason.apply(current.eye_not_testable_reason),
            verbal_response: self.verbal_response.apply(current.verbal_response),
            verbal_not_testable_reason: self.verbal_not_testable_reason.apply(current.verbal_not_testable_reason),
            motor_response: self.motor_response.apply(current.motor_response),
            motor_not_testable_reason: self.motor_not_testable_reason.apply(current.motor_not_testable_reason),
            left_pupil_reactivity: self.left_pupil_reactivity.apply(current.left_pupil_reactivity),
            right_pupil_reactivity: self.right_pupil_reactivity.apply(current.right_pupil_reactivity),
            left_pupil_size_mm: self.left_pupil_size_mm.apply(current.left_pupil_size_mm),
            right_pupil_size_mm: self.right_pupil_size_mm.apply(current.right_pupil_size_mm),
            previous_total: self.previous_total.apply(current.previous_total),
            previous_motor_score: self.previous_motor_score.apply(current.previous_motor_score),
            previous_assessed_at: self.previous_assessed_at.apply(current.previous_assessed_at),
            clinical_note: self.clinical_note.apply(current.clinical_note),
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
        .prefix("api/glasgow-coma-scale/glasgow_coma_scales/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
