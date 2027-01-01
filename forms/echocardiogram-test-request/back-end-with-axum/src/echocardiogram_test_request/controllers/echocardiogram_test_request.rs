#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::echocardiogram_test_requests::Model;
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
    pub echo_type: String,
    pub primary_indication: String,
    pub clinical_question: String,
    pub relevant_history: String,
    pub breathlessness: bool,
    pub chest_pain: bool,
    pub palpitations: bool,
    pub syncope: bool,
    pub oedema: bool,
    pub nyha_class: String,
    pub ecg_findings: String,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub bnp_or_nt_probnp: Option<f64>,
    pub known_murmur: bool,
    pub previous_echo: String,
    #[validate(custom(function = "plausible_date"))]
    pub previous_echo_date: Option<Date>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub ejection_fraction_known: Option<f64>,
    pub on_cardiotoxic_chemotherapy: bool,
    pub relevant_medications: String,
    pub urgency: String,
    pub supervising_consultant: String,
    pub requester_contact: String,
    pub notes: String,
    #[serde(default)]
    pub suspected_endocarditis: Option<bool>,
    #[serde(default)]
    pub severe_symptomatic_valve: Option<bool>,
    #[serde(default)]
    pub acute_heart_failure: Option<bool>,
    #[serde(default)]
    pub screen_complete: Option<bool>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO echocardiogram_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, echo_type, \
            primary_indication, clinical_question, relevant_history, breathlessness, \
            chest_pain, palpitations, syncope, oedema, nyha_class, ecg_findings, \
            bnp_or_nt_probnp, known_murmur, previous_echo, previous_echo_date, \
            ejection_fraction_known, on_cardiotoxic_chemotherapy, relevant_medications, \
            urgency, supervising_consultant, requester_contact, notes, \
            suspected_endocarditis, severe_symptomatic_valve, acute_heart_failure, \
            screen_complete) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, \
            $28, $29, COALESCE($30, FALSE), COALESCE($31, FALSE), COALESCE($32, FALSE), \
            COALESCE($33, FALSE)) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.echo_type)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.breathlessness)
        .bind(self.chest_pain)
        .bind(self.palpitations)
        .bind(self.syncope)
        .bind(self.oedema)
        .bind(&self.nyha_class)
        .bind(&self.ecg_findings)
        .bind(self.bnp_or_nt_probnp)
        .bind(self.known_murmur)
        .bind(&self.previous_echo)
        .bind(self.previous_echo_date)
        .bind(self.ejection_fraction_known)
        .bind(self.on_cardiotoxic_chemotherapy)
        .bind(&self.relevant_medications)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(&self.notes)
        .bind(self.suspected_endocarditis)
        .bind(self.severe_symptomatic_valve)
        .bind(self.acute_heart_failure)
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
            "UPDATE echocardiogram_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, echo_type = $9, primary_indication = $10, \
            clinical_question = $11, relevant_history = $12, breathlessness = $13, \
            chest_pain = $14, palpitations = $15, syncope = $16, oedema = $17, \
            nyha_class = $18, ecg_findings = $19, bnp_or_nt_probnp = $20, known_murmur = \
            $21, previous_echo = $22, previous_echo_date = $23, ejection_fraction_known \
            = $24, on_cardiotoxic_chemotherapy = $25, relevant_medications = $26, \
            urgency = $27, supervising_consultant = $28, requester_contact = $29, notes \
            = $30, suspected_endocarditis = COALESCE($31, suspected_endocarditis), \
            severe_symptomatic_valve = COALESCE($32, severe_symptomatic_valve), \
            acute_heart_failure = COALESCE($33, acute_heart_failure), screen_complete = \
            COALESCE($34, screen_complete), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($35::timestamptz IS NULL OR updated_at = $35) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.echo_type)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.breathlessness)
        .bind(self.chest_pain)
        .bind(self.palpitations)
        .bind(self.syncope)
        .bind(self.oedema)
        .bind(&self.nyha_class)
        .bind(&self.ecg_findings)
        .bind(self.bnp_or_nt_probnp)
        .bind(self.known_murmur)
        .bind(&self.previous_echo)
        .bind(self.previous_echo_date)
        .bind(self.ejection_fraction_known)
        .bind(self.on_cardiotoxic_chemotherapy)
        .bind(&self.relevant_medications)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(&self.notes)
        .bind(self.suspected_endocarditis)
        .bind(self.severe_symptomatic_valve)
        .bind(self.acute_heart_failure)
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
    pub echo_type: PatchValue<String>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_question: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub breathlessness: PatchValue<bool>,
    #[serde(default)]
    pub chest_pain: PatchValue<bool>,
    #[serde(default)]
    pub palpitations: PatchValue<bool>,
    #[serde(default)]
    pub syncope: PatchValue<bool>,
    #[serde(default)]
    pub oedema: PatchValue<bool>,
    #[serde(default)]
    pub nyha_class: PatchValue<String>,
    #[serde(default)]
    pub ecg_findings: PatchValue<String>,
    #[serde(default)]
    pub bnp_or_nt_probnp: PatchNullable<f64>,
    #[serde(default)]
    pub known_murmur: PatchValue<bool>,
    #[serde(default)]
    pub previous_echo: PatchValue<String>,
    #[serde(default)]
    pub previous_echo_date: PatchNullable<Date>,
    #[serde(default)]
    pub ejection_fraction_known: PatchNullable<f64>,
    #[serde(default)]
    pub on_cardiotoxic_chemotherapy: PatchValue<bool>,
    #[serde(default)]
    pub relevant_medications: PatchValue<String>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub supervising_consultant: PatchValue<String>,
    #[serde(default)]
    pub requester_contact: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
    #[serde(default)]
    pub suspected_endocarditis: PatchValue<bool>,
    #[serde(default)]
    pub severe_symptomatic_valve: PatchValue<bool>,
    #[serde(default)]
    pub acute_heart_failure: PatchValue<bool>,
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
            echo_type: self.echo_type.apply(current.echo_type),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            breathlessness: self.breathlessness.apply(current.breathlessness),
            chest_pain: self.chest_pain.apply(current.chest_pain),
            palpitations: self.palpitations.apply(current.palpitations),
            syncope: self.syncope.apply(current.syncope),
            oedema: self.oedema.apply(current.oedema),
            nyha_class: self.nyha_class.apply(current.nyha_class),
            ecg_findings: self.ecg_findings.apply(current.ecg_findings),
            bnp_or_nt_probnp: self.bnp_or_nt_probnp.apply(current.bnp_or_nt_probnp),
            known_murmur: self.known_murmur.apply(current.known_murmur),
            previous_echo: self.previous_echo.apply(current.previous_echo),
            previous_echo_date: self.previous_echo_date.apply(current.previous_echo_date),
            ejection_fraction_known: self.ejection_fraction_known.apply(current.ejection_fraction_known),
            on_cardiotoxic_chemotherapy: self.on_cardiotoxic_chemotherapy.apply(current.on_cardiotoxic_chemotherapy),
            relevant_medications: self.relevant_medications.apply(current.relevant_medications),
            urgency: self.urgency.apply(current.urgency),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            requester_contact: self.requester_contact.apply(current.requester_contact),
            notes: self.notes.apply(current.notes),
            suspected_endocarditis: Some(self.suspected_endocarditis.apply(current.suspected_endocarditis)),
            severe_symptomatic_valve: Some(self.severe_symptomatic_valve.apply(current.severe_symptomatic_valve)),
            acute_heart_failure: Some(self.acute_heart_failure.apply(current.acute_heart_failure)),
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
        .prefix("api/echocardiogram-test-request/echocardiogram_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
