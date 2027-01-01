#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::allergy_skin_test_requests::Model;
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
    pub test_type: String,
    pub allergen_aeroallergens: bool,
    pub allergen_food: bool,
    pub allergen_drug: bool,
    pub allergen_venom: bool,
    pub allergen_latex: bool,
    pub allergen_contact: bool,
    pub primary_indication: String,
    pub clinical_question: String,
    pub clinical_details: String,
    pub previous_anaphylaxis: bool,
    pub on_antihistamines: bool,
    pub on_beta_blocker: bool,
    pub current_skin_disease: bool,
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
            "INSERT INTO allergy_skin_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, test_type, \
            allergen_aeroallergens, allergen_food, allergen_drug, allergen_venom, \
            allergen_latex, allergen_contact, primary_indication, clinical_question, \
            clinical_details, previous_anaphylaxis, on_antihistamines, on_beta_blocker, \
            current_skin_disease, urgency, supervising_consultant, requester_contact, \
            notes, screen_complete) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, \
            COALESCE($26, FALSE)) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.test_type)
        .bind(self.allergen_aeroallergens)
        .bind(self.allergen_food)
        .bind(self.allergen_drug)
        .bind(self.allergen_venom)
        .bind(self.allergen_latex)
        .bind(self.allergen_contact)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.clinical_details)
        .bind(self.previous_anaphylaxis)
        .bind(self.on_antihistamines)
        .bind(self.on_beta_blocker)
        .bind(self.current_skin_disease)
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
            "UPDATE allergy_skin_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, test_type = $9, allergen_aeroallergens = $10, \
            allergen_food = $11, allergen_drug = $12, allergen_venom = $13, \
            allergen_latex = $14, allergen_contact = $15, primary_indication = $16, \
            clinical_question = $17, clinical_details = $18, previous_anaphylaxis = $19, \
            on_antihistamines = $20, on_beta_blocker = $21, current_skin_disease = $22, \
            urgency = $23, supervising_consultant = $24, requester_contact = $25, notes \
            = $26, screen_complete = COALESCE($27, screen_complete), updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($28::timestamptz IS NULL OR updated_at = $28) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.test_type)
        .bind(self.allergen_aeroallergens)
        .bind(self.allergen_food)
        .bind(self.allergen_drug)
        .bind(self.allergen_venom)
        .bind(self.allergen_latex)
        .bind(self.allergen_contact)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.clinical_details)
        .bind(self.previous_anaphylaxis)
        .bind(self.on_antihistamines)
        .bind(self.on_beta_blocker)
        .bind(self.current_skin_disease)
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
    pub test_type: PatchValue<String>,
    #[serde(default)]
    pub allergen_aeroallergens: PatchValue<bool>,
    #[serde(default)]
    pub allergen_food: PatchValue<bool>,
    #[serde(default)]
    pub allergen_drug: PatchValue<bool>,
    #[serde(default)]
    pub allergen_venom: PatchValue<bool>,
    #[serde(default)]
    pub allergen_latex: PatchValue<bool>,
    #[serde(default)]
    pub allergen_contact: PatchValue<bool>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_question: PatchValue<String>,
    #[serde(default)]
    pub clinical_details: PatchValue<String>,
    #[serde(default)]
    pub previous_anaphylaxis: PatchValue<bool>,
    #[serde(default)]
    pub on_antihistamines: PatchValue<bool>,
    #[serde(default)]
    pub on_beta_blocker: PatchValue<bool>,
    #[serde(default)]
    pub current_skin_disease: PatchValue<bool>,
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
            test_type: self.test_type.apply(current.test_type),
            allergen_aeroallergens: self.allergen_aeroallergens.apply(current.allergen_aeroallergens),
            allergen_food: self.allergen_food.apply(current.allergen_food),
            allergen_drug: self.allergen_drug.apply(current.allergen_drug),
            allergen_venom: self.allergen_venom.apply(current.allergen_venom),
            allergen_latex: self.allergen_latex.apply(current.allergen_latex),
            allergen_contact: self.allergen_contact.apply(current.allergen_contact),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            clinical_details: self.clinical_details.apply(current.clinical_details),
            previous_anaphylaxis: self.previous_anaphylaxis.apply(current.previous_anaphylaxis),
            on_antihistamines: self.on_antihistamines.apply(current.on_antihistamines),
            on_beta_blocker: self.on_beta_blocker.apply(current.on_beta_blocker),
            current_skin_disease: self.current_skin_disease.apply(current.current_skin_disease),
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
        .prefix("api/allergy-skin-test-request/allergy_skin_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
