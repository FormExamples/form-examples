#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::who_audit_screens::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub q1_frequency: String,
    pub q2_typical_units: String,
    pub q3_binge_freq: String,
    pub q4_impaired_control: String,
    pub q5_failed_expectations: String,
    pub q6_morning_drink: String,
    pub q7_guilt_remorse: String,
    pub q8_blackouts: String,
    pub q9_alcohol_injury: String,
    pub q10_others_concerned: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO who_audit_screens (status, patient_identifier, assessed_at, care_setting, q1_frequency, q2_typical_units, q3_binge_freq, q4_impaired_control, q5_failed_expectations, q6_morning_drink, q7_guilt_remorse, q8_blackouts, q9_alcohol_injury, q10_others_concerned, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.q1_frequency)
        .bind(&self.q2_typical_units)
        .bind(&self.q3_binge_freq)
        .bind(&self.q4_impaired_control)
        .bind(&self.q5_failed_expectations)
        .bind(&self.q6_morning_drink)
        .bind(&self.q7_guilt_remorse)
        .bind(&self.q8_blackouts)
        .bind(&self.q9_alcohol_injury)
        .bind(&self.q10_others_concerned)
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
            "UPDATE who_audit_screens SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, q1_frequency = $6, q2_typical_units = $7, q3_binge_freq = $8, q4_impaired_control = $9, q5_failed_expectations = $10, q6_morning_drink = $11, q7_guilt_remorse = $12, q8_blackouts = $13, q9_alcohol_injury = $14, q10_others_concerned = $15, clinical_notes = $16, patient_id = $17, clinician_id = $18, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.q1_frequency)
        .bind(&self.q2_typical_units)
        .bind(&self.q3_binge_freq)
        .bind(&self.q4_impaired_control)
        .bind(&self.q5_failed_expectations)
        .bind(&self.q6_morning_drink)
        .bind(&self.q7_guilt_remorse)
        .bind(&self.q8_blackouts)
        .bind(&self.q9_alcohol_injury)
        .bind(&self.q10_others_concerned)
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
    pub q1_frequency: PatchValue<String>,
    #[serde(default)]
    pub q2_typical_units: PatchValue<String>,
    #[serde(default)]
    pub q3_binge_freq: PatchValue<String>,
    #[serde(default)]
    pub q4_impaired_control: PatchValue<String>,
    #[serde(default)]
    pub q5_failed_expectations: PatchValue<String>,
    #[serde(default)]
    pub q6_morning_drink: PatchValue<String>,
    #[serde(default)]
    pub q7_guilt_remorse: PatchValue<String>,
    #[serde(default)]
    pub q8_blackouts: PatchValue<String>,
    #[serde(default)]
    pub q9_alcohol_injury: PatchValue<String>,
    #[serde(default)]
    pub q10_others_concerned: PatchValue<String>,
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
            q1_frequency: self.q1_frequency.apply(current.q1_frequency),
            q2_typical_units: self.q2_typical_units.apply(current.q2_typical_units),
            q3_binge_freq: self.q3_binge_freq.apply(current.q3_binge_freq),
            q4_impaired_control: self.q4_impaired_control.apply(current.q4_impaired_control),
            q5_failed_expectations: self.q5_failed_expectations.apply(current.q5_failed_expectations),
            q6_morning_drink: self.q6_morning_drink.apply(current.q6_morning_drink),
            q7_guilt_remorse: self.q7_guilt_remorse.apply(current.q7_guilt_remorse),
            q8_blackouts: self.q8_blackouts.apply(current.q8_blackouts),
            q9_alcohol_injury: self.q9_alcohol_injury.apply(current.q9_alcohol_injury),
            q10_others_concerned: self.q10_others_concerned.apply(current.q10_others_concerned),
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
        .prefix("api/audit-alcohol-use-disorders-identification-test/who_audit_screens/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
