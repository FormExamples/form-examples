#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lumbar_puncture_test_requests::Model;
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
    pub procedure_intent: String,
    pub primary_indication: String,
    pub clinical_question: String,
    pub relevant_history: String,
    pub suspected_raised_intracranial_pressure: bool,
    pub focal_neurological_signs: bool,
    pub reduced_consciousness: bool,
    pub ct_head_status: String,
    pub taking_anticoagulant: bool,
    pub anticoagulant_agent: String,
    pub taking_antiplatelet: bool,
    pub antiplatelet_agent: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub inr: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub platelet_count: Option<f64>,
    pub bleeding_disorder: bool,
    pub local_skin_infection: bool,
    pub opening_pressure_required: bool,
    pub urgency: String,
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
            "INSERT INTO lumbar_puncture_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, procedure_intent, \
            primary_indication, clinical_question, relevant_history, \
            suspected_raised_intracranial_pressure, focal_neurological_signs, \
            reduced_consciousness, ct_head_status, taking_anticoagulant, \
            anticoagulant_agent, taking_antiplatelet, antiplatelet_agent, inr, \
            platelet_count, bleeding_disorder, local_skin_infection, \
            opening_pressure_required, urgency, supervising_consultant, \
            requester_contact, notes, screen_complete) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27, $28, COALESCE($29, FALSE)) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.procedure_intent)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.suspected_raised_intracranial_pressure)
        .bind(self.focal_neurological_signs)
        .bind(self.reduced_consciousness)
        .bind(&self.ct_head_status)
        .bind(self.taking_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.taking_antiplatelet)
        .bind(&self.antiplatelet_agent)
        .bind(self.inr)
        .bind(self.platelet_count)
        .bind(self.bleeding_disorder)
        .bind(self.local_skin_infection)
        .bind(self.opening_pressure_required)
        .bind(&self.urgency)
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
            "UPDATE lumbar_puncture_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, procedure_intent = $9, primary_indication = $10, \
            clinical_question = $11, relevant_history = $12, \
            suspected_raised_intracranial_pressure = $13, focal_neurological_signs = \
            $14, reduced_consciousness = $15, ct_head_status = $16, taking_anticoagulant \
            = $17, anticoagulant_agent = $18, taking_antiplatelet = $19, \
            antiplatelet_agent = $20, inr = $21, platelet_count = $22, bleeding_disorder \
            = $23, local_skin_infection = $24, opening_pressure_required = $25, urgency \
            = $26, supervising_consultant = $27, requester_contact = $28, notes = $29, \
            screen_complete = COALESCE($30, screen_complete), updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($31::timestamptz IS NULL OR updated_at = $31) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.procedure_intent)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.suspected_raised_intracranial_pressure)
        .bind(self.focal_neurological_signs)
        .bind(self.reduced_consciousness)
        .bind(&self.ct_head_status)
        .bind(self.taking_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.taking_antiplatelet)
        .bind(&self.antiplatelet_agent)
        .bind(self.inr)
        .bind(self.platelet_count)
        .bind(self.bleeding_disorder)
        .bind(self.local_skin_infection)
        .bind(self.opening_pressure_required)
        .bind(&self.urgency)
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
    pub procedure_intent: PatchValue<String>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_question: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub suspected_raised_intracranial_pressure: PatchValue<bool>,
    #[serde(default)]
    pub focal_neurological_signs: PatchValue<bool>,
    #[serde(default)]
    pub reduced_consciousness: PatchValue<bool>,
    #[serde(default)]
    pub ct_head_status: PatchValue<String>,
    #[serde(default)]
    pub taking_anticoagulant: PatchValue<bool>,
    #[serde(default)]
    pub anticoagulant_agent: PatchValue<String>,
    #[serde(default)]
    pub taking_antiplatelet: PatchValue<bool>,
    #[serde(default)]
    pub antiplatelet_agent: PatchValue<String>,
    #[serde(default)]
    pub inr: PatchNullable<f64>,
    #[serde(default)]
    pub platelet_count: PatchNullable<f64>,
    #[serde(default)]
    pub bleeding_disorder: PatchValue<bool>,
    #[serde(default)]
    pub local_skin_infection: PatchValue<bool>,
    #[serde(default)]
    pub opening_pressure_required: PatchValue<bool>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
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
            procedure_intent: self.procedure_intent.apply(current.procedure_intent),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            suspected_raised_intracranial_pressure: self.suspected_raised_intracranial_pressure.apply(current.suspected_raised_intracranial_pressure),
            focal_neurological_signs: self.focal_neurological_signs.apply(current.focal_neurological_signs),
            reduced_consciousness: self.reduced_consciousness.apply(current.reduced_consciousness),
            ct_head_status: self.ct_head_status.apply(current.ct_head_status),
            taking_anticoagulant: self.taking_anticoagulant.apply(current.taking_anticoagulant),
            anticoagulant_agent: self.anticoagulant_agent.apply(current.anticoagulant_agent),
            taking_antiplatelet: self.taking_antiplatelet.apply(current.taking_antiplatelet),
            antiplatelet_agent: self.antiplatelet_agent.apply(current.antiplatelet_agent),
            inr: self.inr.apply(current.inr),
            platelet_count: self.platelet_count.apply(current.platelet_count),
            bleeding_disorder: self.bleeding_disorder.apply(current.bleeding_disorder),
            local_skin_infection: self.local_skin_infection.apply(current.local_skin_infection),
            opening_pressure_required: self.opening_pressure_required.apply(current.opening_pressure_required),
            urgency: self.urgency.apply(current.urgency),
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
        .prefix("api/lumbar-puncture-test-request/lumbar_puncture_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
