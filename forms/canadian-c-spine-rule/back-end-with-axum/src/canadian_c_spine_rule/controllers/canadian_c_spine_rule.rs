#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::canadian_c_spine_rules::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub age_65_or_older: String,
    pub dangerous_mechanism: String,
    pub paraesthesias_in_extremities: String,
    pub simple_rear_end_mvc: String,
    pub sitting_position_in_ed: String,
    pub ambulatory_at_any_time: String,
    pub delayed_onset_neck_pain: String,
    pub absence_midline_tenderness: String,
    pub can_rotate_45_degrees: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO canadian_c_spine_rules (status, patient_identifier, assessed_at, care_setting, age_65_or_older, dangerous_mechanism, paraesthesias_in_extremities, simple_rear_end_mvc, sitting_position_in_ed, ambulatory_at_any_time, delayed_onset_neck_pain, absence_midline_tenderness, can_rotate_45_degrees, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.age_65_or_older)
        .bind(&self.dangerous_mechanism)
        .bind(&self.paraesthesias_in_extremities)
        .bind(&self.simple_rear_end_mvc)
        .bind(&self.sitting_position_in_ed)
        .bind(&self.ambulatory_at_any_time)
        .bind(&self.delayed_onset_neck_pain)
        .bind(&self.absence_midline_tenderness)
        .bind(&self.can_rotate_45_degrees)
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
            "UPDATE canadian_c_spine_rules SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, age_65_or_older = $6, dangerous_mechanism = $7, paraesthesias_in_extremities = $8, simple_rear_end_mvc = $9, sitting_position_in_ed = $10, ambulatory_at_any_time = $11, delayed_onset_neck_pain = $12, absence_midline_tenderness = $13, can_rotate_45_degrees = $14, clinical_notes = $15, patient_id = $16, clinician_id = $17, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.age_65_or_older)
        .bind(&self.dangerous_mechanism)
        .bind(&self.paraesthesias_in_extremities)
        .bind(&self.simple_rear_end_mvc)
        .bind(&self.sitting_position_in_ed)
        .bind(&self.ambulatory_at_any_time)
        .bind(&self.delayed_onset_neck_pain)
        .bind(&self.absence_midline_tenderness)
        .bind(&self.can_rotate_45_degrees)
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
    pub age_65_or_older: PatchValue<String>,
    #[serde(default)]
    pub dangerous_mechanism: PatchValue<String>,
    #[serde(default)]
    pub paraesthesias_in_extremities: PatchValue<String>,
    #[serde(default)]
    pub simple_rear_end_mvc: PatchValue<String>,
    #[serde(default)]
    pub sitting_position_in_ed: PatchValue<String>,
    #[serde(default)]
    pub ambulatory_at_any_time: PatchValue<String>,
    #[serde(default)]
    pub delayed_onset_neck_pain: PatchValue<String>,
    #[serde(default)]
    pub absence_midline_tenderness: PatchValue<String>,
    #[serde(default)]
    pub can_rotate_45_degrees: PatchValue<String>,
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
            age_65_or_older: self.age_65_or_older.apply(current.age_65_or_older),
            dangerous_mechanism: self.dangerous_mechanism.apply(current.dangerous_mechanism),
            paraesthesias_in_extremities: self.paraesthesias_in_extremities.apply(current.paraesthesias_in_extremities),
            simple_rear_end_mvc: self.simple_rear_end_mvc.apply(current.simple_rear_end_mvc),
            sitting_position_in_ed: self.sitting_position_in_ed.apply(current.sitting_position_in_ed),
            ambulatory_at_any_time: self.ambulatory_at_any_time.apply(current.ambulatory_at_any_time),
            delayed_onset_neck_pain: self.delayed_onset_neck_pain.apply(current.delayed_onset_neck_pain),
            absence_midline_tenderness: self.absence_midline_tenderness.apply(current.absence_midline_tenderness),
            can_rotate_45_degrees: self.can_rotate_45_degrees.apply(current.can_rotate_45_degrees),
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
        .prefix("api/canadian-c-spine-rule/canadian_c_spine_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
