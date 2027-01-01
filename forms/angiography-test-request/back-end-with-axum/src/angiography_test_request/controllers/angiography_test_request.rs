#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::angiography_test_requests::Model;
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
    pub angiography_type: String,
    pub body_region: String,
    pub primary_indication: String,
    pub clinical_question: String,
    pub relevant_history: String,
    pub contrast_required: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub egfr: Option<f64>,
    pub contrast_allergy: bool,
    pub diabetes: bool,
    pub metformin: bool,
    pub taking_anticoagulant: bool,
    pub anticoagulant_agent: String,
    pub taking_antiplatelet: bool,
    pub bleeding_disorder: bool,
    pub pregnancy_status: String,
    pub urgency: String,
    pub ir_me_r_justification: String,
    pub supervising_consultant: String,
    pub requester_contact: String,
    pub notes: String,
    #[serde(default)]
    pub screen_complete: Option<bool>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO angiography_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, angiography_type, \
            body_region, primary_indication, clinical_question, relevant_history, \
            contrast_required, egfr, contrast_allergy, diabetes, metformin, \
            taking_anticoagulant, anticoagulant_agent, taking_antiplatelet, \
            bleeding_disorder, pregnancy_status, urgency, ir_me_r_justification, \
            supervising_consultant, requester_contact, notes, screen_complete) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, \
            $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, COALESCE($28, FALSE)) \
            RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.angiography_type)
        .bind(&self.body_region)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(&self.contrast_required)
        .bind(self.egfr)
        .bind(self.contrast_allergy)
        .bind(self.diabetes)
        .bind(self.metformin)
        .bind(self.taking_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.taking_antiplatelet)
        .bind(self.bleeding_disorder)
        .bind(&self.pregnancy_status)
        .bind(&self.urgency)
        .bind(&self.ir_me_r_justification)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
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
            "UPDATE angiography_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, angiography_type = $9, body_region = $10, \
            primary_indication = $11, clinical_question = $12, relevant_history = $13, \
            contrast_required = $14, egfr = $15, contrast_allergy = $16, diabetes = $17, \
            metformin = $18, taking_anticoagulant = $19, anticoagulant_agent = $20, \
            taking_antiplatelet = $21, bleeding_disorder = $22, pregnancy_status = $23, \
            urgency = $24, ir_me_r_justification = $25, supervising_consultant = $26, \
            requester_contact = $27, notes = $28, screen_complete = COALESCE($29, \
            screen_complete), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.angiography_type)
        .bind(&self.body_region)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(&self.contrast_required)
        .bind(self.egfr)
        .bind(self.contrast_allergy)
        .bind(self.diabetes)
        .bind(self.metformin)
        .bind(self.taking_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.taking_antiplatelet)
        .bind(self.bleeding_disorder)
        .bind(&self.pregnancy_status)
        .bind(&self.urgency)
        .bind(&self.ir_me_r_justification)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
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
    pub angiography_type: PatchValue<String>,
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
    pub egfr: PatchNullable<f64>,
    #[serde(default)]
    pub contrast_allergy: PatchValue<bool>,
    #[serde(default)]
    pub diabetes: PatchValue<bool>,
    #[serde(default)]
    pub metformin: PatchValue<bool>,
    #[serde(default)]
    pub taking_anticoagulant: PatchValue<bool>,
    #[serde(default)]
    pub anticoagulant_agent: PatchValue<String>,
    #[serde(default)]
    pub taking_antiplatelet: PatchValue<bool>,
    #[serde(default)]
    pub bleeding_disorder: PatchValue<bool>,
    #[serde(default)]
    pub pregnancy_status: PatchValue<String>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub ir_me_r_justification: PatchValue<String>,
    #[serde(default)]
    pub supervising_consultant: PatchValue<String>,
    #[serde(default)]
    pub requester_contact: PatchValue<String>,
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
            angiography_type: self.angiography_type.apply(current.angiography_type),
            body_region: self.body_region.apply(current.body_region),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            contrast_required: self.contrast_required.apply(current.contrast_required),
            egfr: self.egfr.apply(current.egfr),
            contrast_allergy: self.contrast_allergy.apply(current.contrast_allergy),
            diabetes: self.diabetes.apply(current.diabetes),
            metformin: self.metformin.apply(current.metformin),
            taking_anticoagulant: self.taking_anticoagulant.apply(current.taking_anticoagulant),
            anticoagulant_agent: self.anticoagulant_agent.apply(current.anticoagulant_agent),
            taking_antiplatelet: self.taking_antiplatelet.apply(current.taking_antiplatelet),
            bleeding_disorder: self.bleeding_disorder.apply(current.bleeding_disorder),
            pregnancy_status: self.pregnancy_status.apply(current.pregnancy_status),
            urgency: self.urgency.apply(current.urgency),
            ir_me_r_justification: self.ir_me_r_justification.apply(current.ir_me_r_justification),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            requester_contact: self.requester_contact.apply(current.requester_contact),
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
        .prefix("api/angiography-test-request/angiography_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
