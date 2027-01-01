#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_kingdom_death_registrations::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub informant_id: Option<Uuid>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub deceased_name: Option<String>,
    #[serde(default)]
    pub sex: Option<String>,
    #[serde(default)]
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    #[serde(default)]
    #[validate(custom(function = "plausible_date"))]
    pub date_of_death: Option<Date>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub place_of_death: Option<String>,
    #[serde(default)]
    pub death_jurisdiction: Option<String>,
    #[serde(default)]
    pub deceased_particulars_known: Option<String>,
    #[serde(default)]
    pub mccd_received: Option<String>,
    #[serde(default)]
    pub medical_examiner_status: Option<String>,
    #[serde(default)]
    #[validate(custom(function = "plausible_date"))]
    pub medical_examiner_confirmation_date: Option<Date>,
    #[serde(default)]
    pub referred_to_coroner: Option<String>,
    #[serde(default)]
    pub coroner_stage: Option<String>,
    #[serde(default)]
    pub coroner_certificate_received: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub informant_name: Option<String>,
    #[serde(default)]
    pub informant_relationship: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub informant_address: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub register_office: Option<String>,
    #[serde(default)]
    pub appointment_booked: Option<String>,
    #[serde(default)]
    pub supporting_documents_available: Option<String>,
    #[serde(default)]
    #[validate(custom(function = "plausible_date"))]
    pub registration_date: Option<Date>,
    #[serde(default)]
    #[validate(custom(function = "plausible_date"))]
    pub as_of_date: Option<Date>,
    #[serde(default)]
    pub disposal_method: Option<String>,
    #[serde(default)]
    pub disposal_certificate_issued: Option<String>,
    #[serde(default)]
    pub tell_us_once_status: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub tell_us_once_reference: Option<String>,
    #[serde(default)]
    pub copies_requested: Option<i32>,
    #[serde(default)]
    pub copy_order_channel: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub gro_index_reference: Option<String>,
    #[serde(default)]
    pub priority_service: Option<String>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO united_kingdom_death_registrations (patient_id, informant_id, \
            deceased_name, sex, date_of_birth, date_of_death, place_of_death, \
            death_jurisdiction, deceased_particulars_known, mccd_received, \
            medical_examiner_status, medical_examiner_confirmation_date, \
            referred_to_coroner, coroner_stage, coroner_certificate_received, \
            informant_name, informant_relationship, informant_address, register_office, \
            appointment_booked, supporting_documents_available, registration_date, \
            as_of_date, disposal_method, disposal_certificate_issued, \
            tell_us_once_status, tell_us_once_reference, copies_requested, \
            copy_order_channel, gro_index_reference, priority_service) VALUES ($1, $2, \
            COALESCE($3, ''), COALESCE($4, ''), $5, $6, COALESCE($7, ''), COALESCE($8, \
            ''), COALESCE($9, ''), COALESCE($10, ''), COALESCE($11, ''), $12, \
            COALESCE($13, ''), COALESCE($14, ''), COALESCE($15, ''), COALESCE($16, ''), \
            COALESCE($17, ''), COALESCE($18, ''), COALESCE($19, ''), COALESCE($20, ''), \
            COALESCE($21, ''), $22, $23, COALESCE($24, ''), COALESCE($25, ''), \
            COALESCE($26, ''), COALESCE($27, ''), $28, COALESCE($29, ''), COALESCE($30, \
            ''), COALESCE($31, '')) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.informant_id)
        .bind(&self.deceased_name)
        .bind(&self.sex)
        .bind(self.date_of_birth)
        .bind(self.date_of_death)
        .bind(&self.place_of_death)
        .bind(&self.death_jurisdiction)
        .bind(&self.deceased_particulars_known)
        .bind(&self.mccd_received)
        .bind(&self.medical_examiner_status)
        .bind(self.medical_examiner_confirmation_date)
        .bind(&self.referred_to_coroner)
        .bind(&self.coroner_stage)
        .bind(&self.coroner_certificate_received)
        .bind(&self.informant_name)
        .bind(&self.informant_relationship)
        .bind(&self.informant_address)
        .bind(&self.register_office)
        .bind(&self.appointment_booked)
        .bind(&self.supporting_documents_available)
        .bind(self.registration_date)
        .bind(self.as_of_date)
        .bind(&self.disposal_method)
        .bind(&self.disposal_certificate_issued)
        .bind(&self.tell_us_once_status)
        .bind(&self.tell_us_once_reference)
        .bind(self.copies_requested)
        .bind(&self.copy_order_channel)
        .bind(&self.gro_index_reference)
        .bind(&self.priority_service)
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
            "UPDATE united_kingdom_death_registrations SET patient_id = $2, informant_id \
            = $3, deceased_name = COALESCE($4, deceased_name), sex = COALESCE($5, sex), \
            date_of_birth = $6, date_of_death = $7, place_of_death = COALESCE($8, \
            place_of_death), death_jurisdiction = COALESCE($9, death_jurisdiction), \
            deceased_particulars_known = COALESCE($10, deceased_particulars_known), \
            mccd_received = COALESCE($11, mccd_received), medical_examiner_status = \
            COALESCE($12, medical_examiner_status), medical_examiner_confirmation_date = \
            $13, referred_to_coroner = COALESCE($14, referred_to_coroner), coroner_stage \
            = COALESCE($15, coroner_stage), coroner_certificate_received = COALESCE($16, \
            coroner_certificate_received), informant_name = COALESCE($17, \
            informant_name), informant_relationship = COALESCE($18, \
            informant_relationship), informant_address = COALESCE($19, \
            informant_address), register_office = COALESCE($20, register_office), \
            appointment_booked = COALESCE($21, appointment_booked), \
            supporting_documents_available = COALESCE($22, \
            supporting_documents_available), registration_date = $23, as_of_date = $24, \
            disposal_method = COALESCE($25, disposal_method), \
            disposal_certificate_issued = COALESCE($26, disposal_certificate_issued), \
            tell_us_once_status = COALESCE($27, tell_us_once_status), \
            tell_us_once_reference = COALESCE($28, tell_us_once_reference), \
            copies_requested = $29, copy_order_channel = COALESCE($30, \
            copy_order_channel), gro_index_reference = COALESCE($31, \
            gro_index_reference), priority_service = COALESCE($32, priority_service), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($33::timestamptz IS NULL OR updated_at = $33) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.informant_id)
        .bind(&self.deceased_name)
        .bind(&self.sex)
        .bind(self.date_of_birth)
        .bind(self.date_of_death)
        .bind(&self.place_of_death)
        .bind(&self.death_jurisdiction)
        .bind(&self.deceased_particulars_known)
        .bind(&self.mccd_received)
        .bind(&self.medical_examiner_status)
        .bind(self.medical_examiner_confirmation_date)
        .bind(&self.referred_to_coroner)
        .bind(&self.coroner_stage)
        .bind(&self.coroner_certificate_received)
        .bind(&self.informant_name)
        .bind(&self.informant_relationship)
        .bind(&self.informant_address)
        .bind(&self.register_office)
        .bind(&self.appointment_booked)
        .bind(&self.supporting_documents_available)
        .bind(self.registration_date)
        .bind(self.as_of_date)
        .bind(&self.disposal_method)
        .bind(&self.disposal_certificate_issued)
        .bind(&self.tell_us_once_status)
        .bind(&self.tell_us_once_reference)
        .bind(self.copies_requested)
        .bind(&self.copy_order_channel)
        .bind(&self.gro_index_reference)
        .bind(&self.priority_service)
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
    pub informant_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub deceased_name: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchNullable<Date>,
    #[serde(default)]
    pub date_of_death: PatchNullable<Date>,
    #[serde(default)]
    pub place_of_death: PatchValue<String>,
    #[serde(default)]
    pub death_jurisdiction: PatchValue<String>,
    #[serde(default)]
    pub deceased_particulars_known: PatchValue<String>,
    #[serde(default)]
    pub mccd_received: PatchValue<String>,
    #[serde(default)]
    pub medical_examiner_status: PatchValue<String>,
    #[serde(default)]
    pub medical_examiner_confirmation_date: PatchNullable<Date>,
    #[serde(default)]
    pub referred_to_coroner: PatchValue<String>,
    #[serde(default)]
    pub coroner_stage: PatchValue<String>,
    #[serde(default)]
    pub coroner_certificate_received: PatchValue<String>,
    #[serde(default)]
    pub informant_name: PatchValue<String>,
    #[serde(default)]
    pub informant_relationship: PatchValue<String>,
    #[serde(default)]
    pub informant_address: PatchValue<String>,
    #[serde(default)]
    pub register_office: PatchValue<String>,
    #[serde(default)]
    pub appointment_booked: PatchValue<String>,
    #[serde(default)]
    pub supporting_documents_available: PatchValue<String>,
    #[serde(default)]
    pub registration_date: PatchNullable<Date>,
    #[serde(default)]
    pub as_of_date: PatchNullable<Date>,
    #[serde(default)]
    pub disposal_method: PatchValue<String>,
    #[serde(default)]
    pub disposal_certificate_issued: PatchValue<String>,
    #[serde(default)]
    pub tell_us_once_status: PatchValue<String>,
    #[serde(default)]
    pub tell_us_once_reference: PatchValue<String>,
    #[serde(default)]
    pub copies_requested: PatchNullable<i32>,
    #[serde(default)]
    pub copy_order_channel: PatchValue<String>,
    #[serde(default)]
    pub gro_index_reference: PatchValue<String>,
    #[serde(default)]
    pub priority_service: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            informant_id: self.informant_id.apply(current.informant_id),
            deceased_name: Some(self.deceased_name.apply(current.deceased_name)),
            sex: Some(self.sex.apply(current.sex)),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            date_of_death: self.date_of_death.apply(current.date_of_death),
            place_of_death: Some(self.place_of_death.apply(current.place_of_death)),
            death_jurisdiction: Some(self.death_jurisdiction.apply(current.death_jurisdiction)),
            deceased_particulars_known: Some(self.deceased_particulars_known.apply(current.deceased_particulars_known)),
            mccd_received: Some(self.mccd_received.apply(current.mccd_received)),
            medical_examiner_status: Some(self.medical_examiner_status.apply(current.medical_examiner_status)),
            medical_examiner_confirmation_date: self.medical_examiner_confirmation_date.apply(current.medical_examiner_confirmation_date),
            referred_to_coroner: Some(self.referred_to_coroner.apply(current.referred_to_coroner)),
            coroner_stage: Some(self.coroner_stage.apply(current.coroner_stage)),
            coroner_certificate_received: Some(self.coroner_certificate_received.apply(current.coroner_certificate_received)),
            informant_name: Some(self.informant_name.apply(current.informant_name)),
            informant_relationship: Some(self.informant_relationship.apply(current.informant_relationship)),
            informant_address: Some(self.informant_address.apply(current.informant_address)),
            register_office: Some(self.register_office.apply(current.register_office)),
            appointment_booked: Some(self.appointment_booked.apply(current.appointment_booked)),
            supporting_documents_available: Some(self.supporting_documents_available.apply(current.supporting_documents_available)),
            registration_date: self.registration_date.apply(current.registration_date),
            as_of_date: self.as_of_date.apply(current.as_of_date),
            disposal_method: Some(self.disposal_method.apply(current.disposal_method)),
            disposal_certificate_issued: Some(self.disposal_certificate_issued.apply(current.disposal_certificate_issued)),
            tell_us_once_status: Some(self.tell_us_once_status.apply(current.tell_us_once_status)),
            tell_us_once_reference: Some(self.tell_us_once_reference.apply(current.tell_us_once_reference)),
            copies_requested: self.copies_requested.apply(current.copies_requested),
            copy_order_channel: Some(self.copy_order_channel.apply(current.copy_order_channel)),
            gro_index_reference: Some(self.gro_index_reference.apply(current.gro_index_reference)),
            priority_service: Some(self.priority_service.apply(current.priority_service)),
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
        .prefix("api/united-kingdom-death-registration/united_kingdom_death_registrations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
