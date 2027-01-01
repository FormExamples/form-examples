#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::microbiology_culture_test_requests::Model;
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
    pub specimen_type: String,
    pub specimen_site_detail: String,
    pub test_culture_and_sensitivity: bool,
    pub test_gram_stain: bool,
    pub test_acid_fast_bacilli_tb: bool,
    pub test_fungal_culture: bool,
    pub test_pcr_molecular: bool,
    pub test_c_difficile_toxin: bool,
    pub test_mrsa_screen: bool,
    pub primary_indication: String,
    pub clinical_details: String,
    pub fever: bool,
    pub current_antibiotics: bool,
    pub antibiotic_name: String,
    pub recent_travel: bool,
    pub immunocompromised: bool,
    pub specimen_collected: String,
    pub collection_datetime: Option<DateTimeWithTimeZone>,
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
            "INSERT INTO microbiology_culture_test_requests (patient_id, clinician_id, \
            status, site_name, setting, referral_date, requested_by_date, specimen_type, \
            specimen_site_detail, test_culture_and_sensitivity, test_gram_stain, \
            test_acid_fast_bacilli_tb, test_fungal_culture, test_pcr_molecular, \
            test_c_difficile_toxin, test_mrsa_screen, primary_indication, \
            clinical_details, fever, current_antibiotics, antibiotic_name, \
            recent_travel, immunocompromised, specimen_collected, collection_datetime, \
            urgency, supervising_consultant, requester_contact, notes, screen_complete) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, \
            $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, \
            COALESCE($30, FALSE)) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.specimen_type)
        .bind(&self.specimen_site_detail)
        .bind(self.test_culture_and_sensitivity)
        .bind(self.test_gram_stain)
        .bind(self.test_acid_fast_bacilli_tb)
        .bind(self.test_fungal_culture)
        .bind(self.test_pcr_molecular)
        .bind(self.test_c_difficile_toxin)
        .bind(self.test_mrsa_screen)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(self.fever)
        .bind(self.current_antibiotics)
        .bind(&self.antibiotic_name)
        .bind(self.recent_travel)
        .bind(self.immunocompromised)
        .bind(&self.specimen_collected)
        .bind(self.collection_datetime)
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
            "UPDATE microbiology_culture_test_requests SET patient_id = $2, clinician_id \
            = $3, status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, specimen_type = $9, specimen_site_detail = $10, \
            test_culture_and_sensitivity = $11, test_gram_stain = $12, \
            test_acid_fast_bacilli_tb = $13, test_fungal_culture = $14, \
            test_pcr_molecular = $15, test_c_difficile_toxin = $16, test_mrsa_screen = \
            $17, primary_indication = $18, clinical_details = $19, fever = $20, \
            current_antibiotics = $21, antibiotic_name = $22, recent_travel = $23, \
            immunocompromised = $24, specimen_collected = $25, collection_datetime = \
            $26, urgency = $27, supervising_consultant = $28, requester_contact = $29, \
            notes = $30, screen_complete = COALESCE($31, screen_complete), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($32::timestamptz IS NULL OR updated_at = $32) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.specimen_type)
        .bind(&self.specimen_site_detail)
        .bind(self.test_culture_and_sensitivity)
        .bind(self.test_gram_stain)
        .bind(self.test_acid_fast_bacilli_tb)
        .bind(self.test_fungal_culture)
        .bind(self.test_pcr_molecular)
        .bind(self.test_c_difficile_toxin)
        .bind(self.test_mrsa_screen)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(self.fever)
        .bind(self.current_antibiotics)
        .bind(&self.antibiotic_name)
        .bind(self.recent_travel)
        .bind(self.immunocompromised)
        .bind(&self.specimen_collected)
        .bind(self.collection_datetime)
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
    pub specimen_type: PatchValue<String>,
    #[serde(default)]
    pub specimen_site_detail: PatchValue<String>,
    #[serde(default)]
    pub test_culture_and_sensitivity: PatchValue<bool>,
    #[serde(default)]
    pub test_gram_stain: PatchValue<bool>,
    #[serde(default)]
    pub test_acid_fast_bacilli_tb: PatchValue<bool>,
    #[serde(default)]
    pub test_fungal_culture: PatchValue<bool>,
    #[serde(default)]
    pub test_pcr_molecular: PatchValue<bool>,
    #[serde(default)]
    pub test_c_difficile_toxin: PatchValue<bool>,
    #[serde(default)]
    pub test_mrsa_screen: PatchValue<bool>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_details: PatchValue<String>,
    #[serde(default)]
    pub fever: PatchValue<bool>,
    #[serde(default)]
    pub current_antibiotics: PatchValue<bool>,
    #[serde(default)]
    pub antibiotic_name: PatchValue<String>,
    #[serde(default)]
    pub recent_travel: PatchValue<bool>,
    #[serde(default)]
    pub immunocompromised: PatchValue<bool>,
    #[serde(default)]
    pub specimen_collected: PatchValue<String>,
    #[serde(default)]
    pub collection_datetime: PatchNullable<DateTimeWithTimeZone>,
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
            specimen_type: self.specimen_type.apply(current.specimen_type),
            specimen_site_detail: self.specimen_site_detail.apply(current.specimen_site_detail),
            test_culture_and_sensitivity: self.test_culture_and_sensitivity.apply(current.test_culture_and_sensitivity),
            test_gram_stain: self.test_gram_stain.apply(current.test_gram_stain),
            test_acid_fast_bacilli_tb: self.test_acid_fast_bacilli_tb.apply(current.test_acid_fast_bacilli_tb),
            test_fungal_culture: self.test_fungal_culture.apply(current.test_fungal_culture),
            test_pcr_molecular: self.test_pcr_molecular.apply(current.test_pcr_molecular),
            test_c_difficile_toxin: self.test_c_difficile_toxin.apply(current.test_c_difficile_toxin),
            test_mrsa_screen: self.test_mrsa_screen.apply(current.test_mrsa_screen),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_details: self.clinical_details.apply(current.clinical_details),
            fever: self.fever.apply(current.fever),
            current_antibiotics: self.current_antibiotics.apply(current.current_antibiotics),
            antibiotic_name: self.antibiotic_name.apply(current.antibiotic_name),
            recent_travel: self.recent_travel.apply(current.recent_travel),
            immunocompromised: self.immunocompromised.apply(current.immunocompromised),
            specimen_collected: self.specimen_collected.apply(current.specimen_collected),
            collection_datetime: self.collection_datetime.apply(current.collection_datetime),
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
        .prefix("api/microbiology-culture-test-request/microbiology_culture_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
