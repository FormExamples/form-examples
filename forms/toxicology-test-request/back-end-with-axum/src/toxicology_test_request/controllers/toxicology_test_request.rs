#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::toxicology_test_requests::Model;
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
    pub paracetamol_level: bool,
    pub salicylate_level: bool,
    pub alcohol_level: bool,
    pub drugs_of_abuse_screen: bool,
    pub lithium_level: bool,
    pub digoxin_level: bool,
    pub antiepileptic_drug_level: bool,
    pub carboxyhaemoglobin: bool,
    pub heavy_metals: bool,
    pub specific_drug_level: bool,
    pub primary_indication: String,
    pub clinical_details: String,
    pub suspected_agent: String,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub time_since_ingestion_hours: Option<f64>,
    pub deliberate_overdose: bool,
    pub symptomatic: bool,
    pub specimen_collected: String,
    pub collection_datetime: Option<DateTimeWithTimeZone>,
    pub urgency: String,
    pub supervising_consultant: String,
    pub requester_contact: String,
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO toxicology_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, paracetamol_level, \
            salicylate_level, alcohol_level, drugs_of_abuse_screen, lithium_level, \
            digoxin_level, antiepileptic_drug_level, carboxyhaemoglobin, heavy_metals, \
            specific_drug_level, primary_indication, clinical_details, suspected_agent, \
            time_since_ingestion_hours, deliberate_overdose, symptomatic, \
            specimen_collected, collection_datetime, urgency, supervising_consultant, \
            requester_contact, notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, \
            $26, $27, $28, $29) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(self.paracetamol_level)
        .bind(self.salicylate_level)
        .bind(self.alcohol_level)
        .bind(self.drugs_of_abuse_screen)
        .bind(self.lithium_level)
        .bind(self.digoxin_level)
        .bind(self.antiepileptic_drug_level)
        .bind(self.carboxyhaemoglobin)
        .bind(self.heavy_metals)
        .bind(self.specific_drug_level)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(&self.suspected_agent)
        .bind(self.time_since_ingestion_hours)
        .bind(self.deliberate_overdose)
        .bind(self.symptomatic)
        .bind(&self.specimen_collected)
        .bind(self.collection_datetime)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(&self.notes)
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
            "UPDATE toxicology_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, paracetamol_level = $9, salicylate_level = $10, \
            alcohol_level = $11, drugs_of_abuse_screen = $12, lithium_level = $13, \
            digoxin_level = $14, antiepileptic_drug_level = $15, carboxyhaemoglobin = \
            $16, heavy_metals = $17, specific_drug_level = $18, primary_indication = \
            $19, clinical_details = $20, suspected_agent = $21, \
            time_since_ingestion_hours = $22, deliberate_overdose = $23, symptomatic = \
            $24, specimen_collected = $25, collection_datetime = $26, urgency = $27, \
            supervising_consultant = $28, requester_contact = $29, notes = $30, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($31::timestamptz IS NULL OR updated_at = $31) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(self.paracetamol_level)
        .bind(self.salicylate_level)
        .bind(self.alcohol_level)
        .bind(self.drugs_of_abuse_screen)
        .bind(self.lithium_level)
        .bind(self.digoxin_level)
        .bind(self.antiepileptic_drug_level)
        .bind(self.carboxyhaemoglobin)
        .bind(self.heavy_metals)
        .bind(self.specific_drug_level)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(&self.suspected_agent)
        .bind(self.time_since_ingestion_hours)
        .bind(self.deliberate_overdose)
        .bind(self.symptomatic)
        .bind(&self.specimen_collected)
        .bind(self.collection_datetime)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(&self.notes)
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
    pub paracetamol_level: PatchValue<bool>,
    #[serde(default)]
    pub salicylate_level: PatchValue<bool>,
    #[serde(default)]
    pub alcohol_level: PatchValue<bool>,
    #[serde(default)]
    pub drugs_of_abuse_screen: PatchValue<bool>,
    #[serde(default)]
    pub lithium_level: PatchValue<bool>,
    #[serde(default)]
    pub digoxin_level: PatchValue<bool>,
    #[serde(default)]
    pub antiepileptic_drug_level: PatchValue<bool>,
    #[serde(default)]
    pub carboxyhaemoglobin: PatchValue<bool>,
    #[serde(default)]
    pub heavy_metals: PatchValue<bool>,
    #[serde(default)]
    pub specific_drug_level: PatchValue<bool>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_details: PatchValue<String>,
    #[serde(default)]
    pub suspected_agent: PatchValue<String>,
    #[serde(default)]
    pub time_since_ingestion_hours: PatchNullable<f64>,
    #[serde(default)]
    pub deliberate_overdose: PatchValue<bool>,
    #[serde(default)]
    pub symptomatic: PatchValue<bool>,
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
            paracetamol_level: self.paracetamol_level.apply(current.paracetamol_level),
            salicylate_level: self.salicylate_level.apply(current.salicylate_level),
            alcohol_level: self.alcohol_level.apply(current.alcohol_level),
            drugs_of_abuse_screen: self.drugs_of_abuse_screen.apply(current.drugs_of_abuse_screen),
            lithium_level: self.lithium_level.apply(current.lithium_level),
            digoxin_level: self.digoxin_level.apply(current.digoxin_level),
            antiepileptic_drug_level: self.antiepileptic_drug_level.apply(current.antiepileptic_drug_level),
            carboxyhaemoglobin: self.carboxyhaemoglobin.apply(current.carboxyhaemoglobin),
            heavy_metals: self.heavy_metals.apply(current.heavy_metals),
            specific_drug_level: self.specific_drug_level.apply(current.specific_drug_level),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_details: self.clinical_details.apply(current.clinical_details),
            suspected_agent: self.suspected_agent.apply(current.suspected_agent),
            time_since_ingestion_hours: self.time_since_ingestion_hours.apply(current.time_since_ingestion_hours),
            deliberate_overdose: self.deliberate_overdose.apply(current.deliberate_overdose),
            symptomatic: self.symptomatic.apply(current.symptomatic),
            specimen_collected: self.specimen_collected.apply(current.specimen_collected),
            collection_datetime: self.collection_datetime.apply(current.collection_datetime),
            urgency: self.urgency.apply(current.urgency),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            requester_contact: self.requester_contact.apply(current.requester_contact),
            notes: self.notes.apply(current.notes),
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
        .prefix("api/toxicology-test-request/toxicology_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
