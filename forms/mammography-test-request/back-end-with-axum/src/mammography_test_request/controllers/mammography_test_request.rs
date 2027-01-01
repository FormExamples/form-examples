#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::mammography_test_requests::Model;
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
    pub exam_type: String,
    pub primary_indication: String,
    pub clinical_question: String,
    pub relevant_history: String,
    pub laterality: String,
    pub symptom_lump: bool,
    pub symptom_pain: bool,
    pub symptom_nipple_discharge: bool,
    pub symptom_skin_change: bool,
    pub symptom_nipple_inversion: bool,
    pub previous_mammogram: String,
    #[validate(custom(function = "plausible_date"))]
    pub previous_mammogram_date: Option<Date>,
    pub family_history_breast_cancer: bool,
    pub breast_implants: bool,
    pub pregnancy_or_lactating: String,
    pub hormone_replacement_therapy: bool,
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
            "INSERT INTO mammography_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, exam_type, \
            primary_indication, clinical_question, relevant_history, laterality, \
            symptom_lump, symptom_pain, symptom_nipple_discharge, symptom_skin_change, \
            symptom_nipple_inversion, previous_mammogram, previous_mammogram_date, \
            family_history_breast_cancer, breast_implants, pregnancy_or_lactating, \
            hormone_replacement_therapy, urgency, supervising_consultant, \
            requester_contact, notes, screen_complete) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27, COALESCE($28, FALSE)) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.exam_type)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(&self.laterality)
        .bind(self.symptom_lump)
        .bind(self.symptom_pain)
        .bind(self.symptom_nipple_discharge)
        .bind(self.symptom_skin_change)
        .bind(self.symptom_nipple_inversion)
        .bind(&self.previous_mammogram)
        .bind(self.previous_mammogram_date)
        .bind(self.family_history_breast_cancer)
        .bind(self.breast_implants)
        .bind(&self.pregnancy_or_lactating)
        .bind(self.hormone_replacement_therapy)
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
            "UPDATE mammography_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, exam_type = $9, primary_indication = $10, \
            clinical_question = $11, relevant_history = $12, laterality = $13, \
            symptom_lump = $14, symptom_pain = $15, symptom_nipple_discharge = $16, \
            symptom_skin_change = $17, symptom_nipple_inversion = $18, \
            previous_mammogram = $19, previous_mammogram_date = $20, \
            family_history_breast_cancer = $21, breast_implants = $22, \
            pregnancy_or_lactating = $23, hormone_replacement_therapy = $24, urgency = \
            $25, supervising_consultant = $26, requester_contact = $27, notes = $28, \
            screen_complete = COALESCE($29, screen_complete), updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.exam_type)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(&self.laterality)
        .bind(self.symptom_lump)
        .bind(self.symptom_pain)
        .bind(self.symptom_nipple_discharge)
        .bind(self.symptom_skin_change)
        .bind(self.symptom_nipple_inversion)
        .bind(&self.previous_mammogram)
        .bind(self.previous_mammogram_date)
        .bind(self.family_history_breast_cancer)
        .bind(self.breast_implants)
        .bind(&self.pregnancy_or_lactating)
        .bind(self.hormone_replacement_therapy)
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
    pub exam_type: PatchValue<String>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_question: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub laterality: PatchValue<String>,
    #[serde(default)]
    pub symptom_lump: PatchValue<bool>,
    #[serde(default)]
    pub symptom_pain: PatchValue<bool>,
    #[serde(default)]
    pub symptom_nipple_discharge: PatchValue<bool>,
    #[serde(default)]
    pub symptom_skin_change: PatchValue<bool>,
    #[serde(default)]
    pub symptom_nipple_inversion: PatchValue<bool>,
    #[serde(default)]
    pub previous_mammogram: PatchValue<String>,
    #[serde(default)]
    pub previous_mammogram_date: PatchNullable<Date>,
    #[serde(default)]
    pub family_history_breast_cancer: PatchValue<bool>,
    #[serde(default)]
    pub breast_implants: PatchValue<bool>,
    #[serde(default)]
    pub pregnancy_or_lactating: PatchValue<String>,
    #[serde(default)]
    pub hormone_replacement_therapy: PatchValue<bool>,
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
            exam_type: self.exam_type.apply(current.exam_type),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            laterality: self.laterality.apply(current.laterality),
            symptom_lump: self.symptom_lump.apply(current.symptom_lump),
            symptom_pain: self.symptom_pain.apply(current.symptom_pain),
            symptom_nipple_discharge: self.symptom_nipple_discharge.apply(current.symptom_nipple_discharge),
            symptom_skin_change: self.symptom_skin_change.apply(current.symptom_skin_change),
            symptom_nipple_inversion: self.symptom_nipple_inversion.apply(current.symptom_nipple_inversion),
            previous_mammogram: self.previous_mammogram.apply(current.previous_mammogram),
            previous_mammogram_date: self.previous_mammogram_date.apply(current.previous_mammogram_date),
            family_history_breast_cancer: self.family_history_breast_cancer.apply(current.family_history_breast_cancer),
            breast_implants: self.breast_implants.apply(current.breast_implants),
            pregnancy_or_lactating: self.pregnancy_or_lactating.apply(current.pregnancy_or_lactating),
            hormone_replacement_therapy: self.hormone_replacement_therapy.apply(current.hormone_replacement_therapy),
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
        .prefix("api/mammography-test-request/mammography_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
