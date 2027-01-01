#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::blood_transfusion_records::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub component_type: String,
    pub unit_donation_number: String,
    pub two_person_id_verified: String,
    pub blood_group_compatibility_checked: String,
    pub expiry_and_visual_integrity_ok: String,
    pub special_requirements_checked: String,
    pub informed_consent_documented: String,
    pub baseline_obs_recorded: String,
    pub fifteen_min_obs_recorded: String,
    pub within_four_hour_window: String,
    pub reaction_severity: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO blood_transfusion_records (status, patient_identifier, assessed_at, care_setting, component_type, unit_donation_number, two_person_id_verified, blood_group_compatibility_checked, expiry_and_visual_integrity_ok, special_requirements_checked, informed_consent_documented, baseline_obs_recorded, fifteen_min_obs_recorded, within_four_hour_window, reaction_severity, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.component_type)
        .bind(&self.unit_donation_number)
        .bind(&self.two_person_id_verified)
        .bind(&self.blood_group_compatibility_checked)
        .bind(&self.expiry_and_visual_integrity_ok)
        .bind(&self.special_requirements_checked)
        .bind(&self.informed_consent_documented)
        .bind(&self.baseline_obs_recorded)
        .bind(&self.fifteen_min_obs_recorded)
        .bind(&self.within_four_hour_window)
        .bind(&self.reaction_severity)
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
            "UPDATE blood_transfusion_records SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, component_type = $6, unit_donation_number = $7, two_person_id_verified = $8, blood_group_compatibility_checked = $9, expiry_and_visual_integrity_ok = $10, special_requirements_checked = $11, informed_consent_documented = $12, baseline_obs_recorded = $13, fifteen_min_obs_recorded = $14, within_four_hour_window = $15, reaction_severity = $16, clinical_notes = $17, patient_id = $18, clinician_id = $19, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.component_type)
        .bind(&self.unit_donation_number)
        .bind(&self.two_person_id_verified)
        .bind(&self.blood_group_compatibility_checked)
        .bind(&self.expiry_and_visual_integrity_ok)
        .bind(&self.special_requirements_checked)
        .bind(&self.informed_consent_documented)
        .bind(&self.baseline_obs_recorded)
        .bind(&self.fifteen_min_obs_recorded)
        .bind(&self.within_four_hour_window)
        .bind(&self.reaction_severity)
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
    pub component_type: PatchValue<String>,
    #[serde(default)]
    pub unit_donation_number: PatchValue<String>,
    #[serde(default)]
    pub two_person_id_verified: PatchValue<String>,
    #[serde(default)]
    pub blood_group_compatibility_checked: PatchValue<String>,
    #[serde(default)]
    pub expiry_and_visual_integrity_ok: PatchValue<String>,
    #[serde(default)]
    pub special_requirements_checked: PatchValue<String>,
    #[serde(default)]
    pub informed_consent_documented: PatchValue<String>,
    #[serde(default)]
    pub baseline_obs_recorded: PatchValue<String>,
    #[serde(default)]
    pub fifteen_min_obs_recorded: PatchValue<String>,
    #[serde(default)]
    pub within_four_hour_window: PatchValue<String>,
    #[serde(default)]
    pub reaction_severity: PatchValue<String>,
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
            component_type: self.component_type.apply(current.component_type),
            unit_donation_number: self.unit_donation_number.apply(current.unit_donation_number),
            two_person_id_verified: self.two_person_id_verified.apply(current.two_person_id_verified),
            blood_group_compatibility_checked: self.blood_group_compatibility_checked.apply(current.blood_group_compatibility_checked),
            expiry_and_visual_integrity_ok: self.expiry_and_visual_integrity_ok.apply(current.expiry_and_visual_integrity_ok),
            special_requirements_checked: self.special_requirements_checked.apply(current.special_requirements_checked),
            informed_consent_documented: self.informed_consent_documented.apply(current.informed_consent_documented),
            baseline_obs_recorded: self.baseline_obs_recorded.apply(current.baseline_obs_recorded),
            fifteen_min_obs_recorded: self.fifteen_min_obs_recorded.apply(current.fifteen_min_obs_recorded),
            within_four_hour_window: self.within_four_hour_window.apply(current.within_four_hour_window),
            reaction_severity: self.reaction_severity.apply(current.reaction_severity),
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
        .prefix("api/blood-transfusion-administration-record/blood_transfusion_records/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
