#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::coagulation_test_requests::Model;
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
    pub prothrombin_time_inr: bool,
    pub activated_partial_thromboplastin_time: bool,
    pub fibrinogen: bool,
    pub d_dimer: bool,
    pub thrombophilia_screen: bool,
    pub factor_assays: bool,
    pub anti_xa_assay: bool,
    pub mixing_studies: bool,
    pub von_willebrand_screen: bool,
    pub primary_indication: String,
    pub clinical_details: String,
    pub on_anticoagulant: bool,
    pub anticoagulant_agent: String,
    pub bleeding_history: bool,
    pub thrombosis_history: bool,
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
            "INSERT INTO coagulation_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, prothrombin_time_inr, \
            activated_partial_thromboplastin_time, fibrinogen, d_dimer, \
            thrombophilia_screen, factor_assays, anti_xa_assay, mixing_studies, \
            von_willebrand_screen, primary_indication, clinical_details, \
            on_anticoagulant, anticoagulant_agent, bleeding_history, thrombosis_history, \
            specimen_collected, collection_datetime, urgency, supervising_consultant, \
            requester_contact, notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, \
            $26, $27, $28) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(self.prothrombin_time_inr)
        .bind(self.activated_partial_thromboplastin_time)
        .bind(self.fibrinogen)
        .bind(self.d_dimer)
        .bind(self.thrombophilia_screen)
        .bind(self.factor_assays)
        .bind(self.anti_xa_assay)
        .bind(self.mixing_studies)
        .bind(self.von_willebrand_screen)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(self.on_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.bleeding_history)
        .bind(self.thrombosis_history)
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
            "UPDATE coagulation_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, prothrombin_time_inr = $9, \
            activated_partial_thromboplastin_time = $10, fibrinogen = $11, d_dimer = \
            $12, thrombophilia_screen = $13, factor_assays = $14, anti_xa_assay = $15, \
            mixing_studies = $16, von_willebrand_screen = $17, primary_indication = $18, \
            clinical_details = $19, on_anticoagulant = $20, anticoagulant_agent = $21, \
            bleeding_history = $22, thrombosis_history = $23, specimen_collected = $24, \
            collection_datetime = $25, urgency = $26, supervising_consultant = $27, \
            requester_contact = $28, notes = $29, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(self.prothrombin_time_inr)
        .bind(self.activated_partial_thromboplastin_time)
        .bind(self.fibrinogen)
        .bind(self.d_dimer)
        .bind(self.thrombophilia_screen)
        .bind(self.factor_assays)
        .bind(self.anti_xa_assay)
        .bind(self.mixing_studies)
        .bind(self.von_willebrand_screen)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(self.on_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.bleeding_history)
        .bind(self.thrombosis_history)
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
    pub prothrombin_time_inr: PatchValue<bool>,
    #[serde(default)]
    pub activated_partial_thromboplastin_time: PatchValue<bool>,
    #[serde(default)]
    pub fibrinogen: PatchValue<bool>,
    #[serde(default)]
    pub d_dimer: PatchValue<bool>,
    #[serde(default)]
    pub thrombophilia_screen: PatchValue<bool>,
    #[serde(default)]
    pub factor_assays: PatchValue<bool>,
    #[serde(default)]
    pub anti_xa_assay: PatchValue<bool>,
    #[serde(default)]
    pub mixing_studies: PatchValue<bool>,
    #[serde(default)]
    pub von_willebrand_screen: PatchValue<bool>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_details: PatchValue<String>,
    #[serde(default)]
    pub on_anticoagulant: PatchValue<bool>,
    #[serde(default)]
    pub anticoagulant_agent: PatchValue<String>,
    #[serde(default)]
    pub bleeding_history: PatchValue<bool>,
    #[serde(default)]
    pub thrombosis_history: PatchValue<bool>,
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
            prothrombin_time_inr: self.prothrombin_time_inr.apply(current.prothrombin_time_inr),
            activated_partial_thromboplastin_time: self.activated_partial_thromboplastin_time.apply(current.activated_partial_thromboplastin_time),
            fibrinogen: self.fibrinogen.apply(current.fibrinogen),
            d_dimer: self.d_dimer.apply(current.d_dimer),
            thrombophilia_screen: self.thrombophilia_screen.apply(current.thrombophilia_screen),
            factor_assays: self.factor_assays.apply(current.factor_assays),
            anti_xa_assay: self.anti_xa_assay.apply(current.anti_xa_assay),
            mixing_studies: self.mixing_studies.apply(current.mixing_studies),
            von_willebrand_screen: self.von_willebrand_screen.apply(current.von_willebrand_screen),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_details: self.clinical_details.apply(current.clinical_details),
            on_anticoagulant: self.on_anticoagulant.apply(current.on_anticoagulant),
            anticoagulant_agent: self.anticoagulant_agent.apply(current.anticoagulant_agent),
            bleeding_history: self.bleeding_history.apply(current.bleeding_history),
            thrombosis_history: self.thrombosis_history.apply(current.thrombosis_history),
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
        .prefix("api/coagulation-test-request/coagulation_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
