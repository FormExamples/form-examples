#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::ct_scan_test_requests::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub status: String,
    pub site_name: String,
    pub setting: String,
    #[validate(custom(function = "plausible_date"))]
    pub referral_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub requested_by_date: Option<Date>,
    pub body_region: String,
    pub primary_indication: String,
    pub clinical_question: String,
    pub relevant_history: String,
    pub contrast_required: String,
    pub pregnancy_status: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub egfr: Option<f64>,
    pub previous_contrast_reaction: String,
    pub iodine_contrast_allergy: bool,
    pub metformin: bool,
    pub diabetes: bool,
    pub renal_impairment: bool,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_kg: Option<f64>,
    pub relevant_previous_imaging: String,
    pub urgency: String,
    pub supervising_consultant: String,
    pub ir_me_r_justification: String,
    pub notes: String,
    #[serde(default)]
    pub screen_complete: Option<bool>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO ct_scan_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, body_region, \
            primary_indication, clinical_question, relevant_history, contrast_required, \
            pregnancy_status, egfr, previous_contrast_reaction, iodine_contrast_allergy, \
            metformin, diabetes, renal_impairment, weight_kg, relevant_previous_imaging, \
            urgency, supervising_consultant, ir_me_r_justification, notes, \
            screen_complete) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, \
            COALESCE($26, FALSE)) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.body_region)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(&self.contrast_required)
        .bind(&self.pregnancy_status)
        .bind(self.egfr)
        .bind(&self.previous_contrast_reaction)
        .bind(self.iodine_contrast_allergy)
        .bind(self.metformin)
        .bind(self.diabetes)
        .bind(self.renal_impairment)
        .bind(self.weight_kg)
        .bind(&self.relevant_previous_imaging)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.ir_me_r_justification)
        .bind(&self.notes)
        .bind(self.screen_complete)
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
            "UPDATE ct_scan_test_requests SET patient_id = $2, clinician_id = $3, status \
            = $4, site_name = $5, setting = $6, referral_date = $7, requested_by_date = \
            $8, body_region = $9, primary_indication = $10, clinical_question = $11, \
            relevant_history = $12, contrast_required = $13, pregnancy_status = $14, \
            egfr = $15, previous_contrast_reaction = $16, iodine_contrast_allergy = $17, \
            metformin = $18, diabetes = $19, renal_impairment = $20, weight_kg = $21, \
            relevant_previous_imaging = $22, urgency = $23, supervising_consultant = \
            $24, ir_me_r_justification = $25, notes = $26, screen_complete = \
            COALESCE($27, screen_complete), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($28::timestamptz IS NULL OR updated_at = $28) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.body_region)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(&self.contrast_required)
        .bind(&self.pregnancy_status)
        .bind(self.egfr)
        .bind(&self.previous_contrast_reaction)
        .bind(self.iodine_contrast_allergy)
        .bind(self.metformin)
        .bind(self.diabetes)
        .bind(self.renal_impairment)
        .bind(self.weight_kg)
        .bind(&self.relevant_previous_imaging)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.ir_me_r_justification)
        .bind(&self.notes)
        .bind(self.screen_complete)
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
    pub clinician_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub site_name: PatchValue<String>,
    #[serde(default)]
    pub setting: PatchValue<String>,
    #[serde(default)]
    pub referral_date: PatchNullable<Date>,
    #[serde(default)]
    pub requested_by_date: PatchNullable<Date>,
    #[serde(default)]
    pub body_region: PatchValue<String>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_question: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub contrast_required: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_status: PatchValue<String>,
    #[serde(default)]
    pub egfr: PatchNullable<f64>,
    #[serde(default)]
    pub previous_contrast_reaction: PatchValue<String>,
    #[serde(default)]
    pub iodine_contrast_allergy: PatchValue<bool>,
    #[serde(default)]
    pub metformin: PatchValue<bool>,
    #[serde(default)]
    pub diabetes: PatchValue<bool>,
    #[serde(default)]
    pub renal_impairment: PatchValue<bool>,
    #[serde(default)]
    pub weight_kg: PatchNullable<f64>,
    #[serde(default)]
    pub relevant_previous_imaging: PatchValue<String>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub supervising_consultant: PatchValue<String>,
    #[serde(default)]
    pub ir_me_r_justification: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
    #[serde(default)]
    pub screen_complete: PatchValue<bool>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            site_name: self.site_name.apply(current.site_name),
            setting: self.setting.apply(current.setting),
            referral_date: self.referral_date.apply(current.referral_date),
            requested_by_date: self.requested_by_date.apply(current.requested_by_date),
            body_region: self.body_region.apply(current.body_region),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            contrast_required: self.contrast_required.apply(current.contrast_required),
            pregnancy_status: self.pregnancy_status.apply(current.pregnancy_status),
            egfr: self.egfr.apply(current.egfr),
            previous_contrast_reaction: self.previous_contrast_reaction.apply(current.previous_contrast_reaction),
            iodine_contrast_allergy: self.iodine_contrast_allergy.apply(current.iodine_contrast_allergy),
            metformin: self.metformin.apply(current.metformin),
            diabetes: self.diabetes.apply(current.diabetes),
            renal_impairment: self.renal_impairment.apply(current.renal_impairment),
            weight_kg: self.weight_kg.apply(current.weight_kg),
            relevant_previous_imaging: self.relevant_previous_imaging.apply(current.relevant_previous_imaging),
            urgency: self.urgency.apply(current.urgency),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            ir_me_r_justification: self.ir_me_r_justification.apply(current.ir_me_r_justification),
            notes: self.notes.apply(current.notes),
            screen_complete: Some(self.screen_complete.apply(current.screen_complete)),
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
        .prefix("api/ct-scan-test-request/ct_scan_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
