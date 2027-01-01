//! United kingdom vehicle registration application module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_kingdom_vehicle_registration_applications::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Applicant id.
    pub applicant_id: Uuid,
    /// Keeper id.
    pub keeper_id: Option<Uuid>,
    /// Application type.
    pub application_type: String,
    /// Application date.
    #[validate(custom(function = "plausible_date"))]
    pub application_date: Option<Date>,
    /// V5c status.
    pub v5c_status: String,
    /// Weeks since change of keeper.
    pub weeks_since_change_of_keeper: Option<i32>,
    /// New keeper slip provided.
    pub new_keeper_slip_provided: String,
    /// Owner differs from keeper.
    pub owner_differs_from_keeper: String,
    /// Owner name.
    #[validate(length(max = TEXT_MAX))]
    pub owner_name: String,
    /// Keeper address in northern ireland.
    pub keeper_address_in_northern_ireland: String,
    /// Registration number.
    pub registration_number: String,
    /// Vehicle identification number.
    pub vehicle_identification_number: String,
    /// Engine number.
    pub engine_number: String,
    /// Make.
    #[validate(length(max = TEXT_MAX))]
    pub make: String,
    /// Model.
    #[validate(length(max = TEXT_MAX))]
    pub model: String,
    /// Colour.
    #[validate(length(max = TEXT_MAX))]
    pub colour: String,
    /// Vehicle category.
    pub vehicle_category: String,
    /// Fuel type.
    pub fuel_type: String,
    /// Engine capacity as cc.
    pub engine_capacity_as_cc: Option<i32>,
    /// Date of manufacture.
    #[validate(custom(function = "plausible_date"))]
    pub date_of_manufacture: Option<Date>,
    /// Date first used.
    #[validate(custom(function = "plausible_date"))]
    pub date_first_used: Option<Date>,
    /// Seriously damaged.
    pub seriously_damaged: String,
    /// Certificate of newness provided.
    pub certificate_of_newness_provided: String,
    /// Type approval.
    pub type_approval: String,
    /// Mot status.
    pub mot_status: String,
    /// Insurance status.
    pub insurance_status: String,
    /// Country of export.
    #[validate(length(max = TEXT_MAX))]
    pub country_of_export: String,
    /// Import date.
    #[validate(custom(function = "plausible_date"))]
    pub import_date: Option<Date>,
    /// Nova status.
    pub nova_status: String,
    /// Nova reference.
    pub nova_reference: String,
    /// Build evidence provided.
    pub build_evidence_provided: String,
    /// Donor vehicle count.
    pub donor_vehicle_count: Option<i32>,
    /// Fee payment method.
    pub fee_payment_method: String,
    /// Fee paid as pence.
    pub fee_paid_as_pence: Option<i32>,
    /// Declaration signed.
    pub declaration_signed: String,
    /// Declaration date.
    #[validate(custom(function = "plausible_date"))]
    pub declaration_date: Option<Date>,
    /// Applicant note.
    #[validate(length(max = TEXT_MAX))]
    pub applicant_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO united_kingdom_vehicle_registration_applications (applicant_id, \
            keeper_id, application_type, application_date, v5c_status, \
            weeks_since_change_of_keeper, new_keeper_slip_provided, \
            owner_differs_from_keeper, owner_name, keeper_address_in_northern_ireland, \
            registration_number, vehicle_identification_number, engine_number, make, \
            model, colour, vehicle_category, fuel_type, engine_capacity_as_cc, \
            date_of_manufacture, date_first_used, seriously_damaged, \
            certificate_of_newness_provided, type_approval, mot_status, \
            insurance_status, country_of_export, import_date, nova_status, \
            nova_reference, build_evidence_provided, donor_vehicle_count, \
            fee_payment_method, fee_paid_as_pence, declaration_signed, declaration_date, \
            applicant_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, \
            $28, $29, $30, $31, $32, $33, $34, $35, $36, $37) RETURNING *",
        )
        .bind(self.applicant_id)
        .bind(self.keeper_id)
        .bind(&self.application_type)
        .bind(self.application_date)
        .bind(&self.v5c_status)
        .bind(self.weeks_since_change_of_keeper)
        .bind(&self.new_keeper_slip_provided)
        .bind(&self.owner_differs_from_keeper)
        .bind(&self.owner_name)
        .bind(&self.keeper_address_in_northern_ireland)
        .bind(&self.registration_number)
        .bind(&self.vehicle_identification_number)
        .bind(&self.engine_number)
        .bind(&self.make)
        .bind(&self.model)
        .bind(&self.colour)
        .bind(&self.vehicle_category)
        .bind(&self.fuel_type)
        .bind(self.engine_capacity_as_cc)
        .bind(self.date_of_manufacture)
        .bind(self.date_first_used)
        .bind(&self.seriously_damaged)
        .bind(&self.certificate_of_newness_provided)
        .bind(&self.type_approval)
        .bind(&self.mot_status)
        .bind(&self.insurance_status)
        .bind(&self.country_of_export)
        .bind(self.import_date)
        .bind(&self.nova_status)
        .bind(&self.nova_reference)
        .bind(&self.build_evidence_provided)
        .bind(self.donor_vehicle_count)
        .bind(&self.fee_payment_method)
        .bind(self.fee_paid_as_pence)
        .bind(&self.declaration_signed)
        .bind(self.declaration_date)
        .bind(&self.applicant_note)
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
            "UPDATE united_kingdom_vehicle_registration_applications SET applicant_id = \
            $2, keeper_id = $3, application_type = $4, application_date = $5, v5c_status \
            = $6, weeks_since_change_of_keeper = $7, new_keeper_slip_provided = $8, \
            owner_differs_from_keeper = $9, owner_name = $10, \
            keeper_address_in_northern_ireland = $11, registration_number = $12, \
            vehicle_identification_number = $13, engine_number = $14, make = $15, model \
            = $16, colour = $17, vehicle_category = $18, fuel_type = $19, \
            engine_capacity_as_cc = $20, date_of_manufacture = $21, date_first_used = \
            $22, seriously_damaged = $23, certificate_of_newness_provided = $24, \
            type_approval = $25, mot_status = $26, insurance_status = $27, \
            country_of_export = $28, import_date = $29, nova_status = $30, \
            nova_reference = $31, build_evidence_provided = $32, donor_vehicle_count = \
            $33, fee_payment_method = $34, fee_paid_as_pence = $35, declaration_signed = \
            $36, declaration_date = $37, applicant_note = $38, updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($39::timestamptz IS NULL OR updated_at = $39) RETURNING *",
        )
        .bind(id)
        .bind(self.applicant_id)
        .bind(self.keeper_id)
        .bind(&self.application_type)
        .bind(self.application_date)
        .bind(&self.v5c_status)
        .bind(self.weeks_since_change_of_keeper)
        .bind(&self.new_keeper_slip_provided)
        .bind(&self.owner_differs_from_keeper)
        .bind(&self.owner_name)
        .bind(&self.keeper_address_in_northern_ireland)
        .bind(&self.registration_number)
        .bind(&self.vehicle_identification_number)
        .bind(&self.engine_number)
        .bind(&self.make)
        .bind(&self.model)
        .bind(&self.colour)
        .bind(&self.vehicle_category)
        .bind(&self.fuel_type)
        .bind(self.engine_capacity_as_cc)
        .bind(self.date_of_manufacture)
        .bind(self.date_first_used)
        .bind(&self.seriously_damaged)
        .bind(&self.certificate_of_newness_provided)
        .bind(&self.type_approval)
        .bind(&self.mot_status)
        .bind(&self.insurance_status)
        .bind(&self.country_of_export)
        .bind(self.import_date)
        .bind(&self.nova_status)
        .bind(&self.nova_reference)
        .bind(&self.build_evidence_provided)
        .bind(self.donor_vehicle_count)
        .bind(&self.fee_payment_method)
        .bind(self.fee_paid_as_pence)
        .bind(&self.declaration_signed)
        .bind(self.declaration_date)
        .bind(&self.applicant_note)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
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
    pub applicant_id: PatchValue<Uuid>,
    #[serde(default)]
    pub keeper_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub application_type: PatchValue<String>,
    #[serde(default)]
    pub application_date: PatchNullable<Date>,
    #[serde(default)]
    pub v5c_status: PatchValue<String>,
    #[serde(default)]
    pub weeks_since_change_of_keeper: PatchNullable<i32>,
    #[serde(default)]
    pub new_keeper_slip_provided: PatchValue<String>,
    #[serde(default)]
    pub owner_differs_from_keeper: PatchValue<String>,
    #[serde(default)]
    pub owner_name: PatchValue<String>,
    #[serde(default)]
    pub keeper_address_in_northern_ireland: PatchValue<String>,
    #[serde(default)]
    pub registration_number: PatchValue<String>,
    #[serde(default)]
    pub vehicle_identification_number: PatchValue<String>,
    #[serde(default)]
    pub engine_number: PatchValue<String>,
    #[serde(default)]
    pub make: PatchValue<String>,
    #[serde(default)]
    pub model: PatchValue<String>,
    #[serde(default)]
    pub colour: PatchValue<String>,
    #[serde(default)]
    pub vehicle_category: PatchValue<String>,
    #[serde(default)]
    pub fuel_type: PatchValue<String>,
    #[serde(default)]
    pub engine_capacity_as_cc: PatchNullable<i32>,
    #[serde(default)]
    pub date_of_manufacture: PatchNullable<Date>,
    #[serde(default)]
    pub date_first_used: PatchNullable<Date>,
    #[serde(default)]
    pub seriously_damaged: PatchValue<String>,
    #[serde(default)]
    pub certificate_of_newness_provided: PatchValue<String>,
    #[serde(default)]
    pub type_approval: PatchValue<String>,
    #[serde(default)]
    pub mot_status: PatchValue<String>,
    #[serde(default)]
    pub insurance_status: PatchValue<String>,
    #[serde(default)]
    pub country_of_export: PatchValue<String>,
    #[serde(default)]
    pub import_date: PatchNullable<Date>,
    #[serde(default)]
    pub nova_status: PatchValue<String>,
    #[serde(default)]
    pub nova_reference: PatchValue<String>,
    #[serde(default)]
    pub build_evidence_provided: PatchValue<String>,
    #[serde(default)]
    pub donor_vehicle_count: PatchNullable<i32>,
    #[serde(default)]
    pub fee_payment_method: PatchValue<String>,
    #[serde(default)]
    pub fee_paid_as_pence: PatchNullable<i32>,
    #[serde(default)]
    pub declaration_signed: PatchValue<String>,
    #[serde(default)]
    pub declaration_date: PatchNullable<Date>,
    #[serde(default)]
    pub applicant_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            applicant_id: self.applicant_id.apply(current.applicant_id),
            keeper_id: self.keeper_id.apply(current.keeper_id),
            application_type: self.application_type.apply(current.application_type),
            application_date: self.application_date.apply(current.application_date),
            v5c_status: self.v5c_status.apply(current.v5c_status),
            weeks_since_change_of_keeper: self.weeks_since_change_of_keeper.apply(current.weeks_since_change_of_keeper),
            new_keeper_slip_provided: self.new_keeper_slip_provided.apply(current.new_keeper_slip_provided),
            owner_differs_from_keeper: self.owner_differs_from_keeper.apply(current.owner_differs_from_keeper),
            owner_name: self.owner_name.apply(current.owner_name),
            keeper_address_in_northern_ireland: self.keeper_address_in_northern_ireland.apply(current.keeper_address_in_northern_ireland),
            registration_number: self.registration_number.apply(current.registration_number),
            vehicle_identification_number: self.vehicle_identification_number.apply(current.vehicle_identification_number),
            engine_number: self.engine_number.apply(current.engine_number),
            make: self.make.apply(current.make),
            model: self.model.apply(current.model),
            colour: self.colour.apply(current.colour),
            vehicle_category: self.vehicle_category.apply(current.vehicle_category),
            fuel_type: self.fuel_type.apply(current.fuel_type),
            engine_capacity_as_cc: self.engine_capacity_as_cc.apply(current.engine_capacity_as_cc),
            date_of_manufacture: self.date_of_manufacture.apply(current.date_of_manufacture),
            date_first_used: self.date_first_used.apply(current.date_first_used),
            seriously_damaged: self.seriously_damaged.apply(current.seriously_damaged),
            certificate_of_newness_provided: self.certificate_of_newness_provided.apply(current.certificate_of_newness_provided),
            type_approval: self.type_approval.apply(current.type_approval),
            mot_status: self.mot_status.apply(current.mot_status),
            insurance_status: self.insurance_status.apply(current.insurance_status),
            country_of_export: self.country_of_export.apply(current.country_of_export),
            import_date: self.import_date.apply(current.import_date),
            nova_status: self.nova_status.apply(current.nova_status),
            nova_reference: self.nova_reference.apply(current.nova_reference),
            build_evidence_provided: self.build_evidence_provided.apply(current.build_evidence_provided),
            donor_vehicle_count: self.donor_vehicle_count.apply(current.donor_vehicle_count),
            fee_payment_method: self.fee_payment_method.apply(current.fee_payment_method),
            fee_paid_as_pence: self.fee_paid_as_pence.apply(current.fee_paid_as_pence),
            declaration_signed: self.declaration_signed.apply(current.declaration_signed),
            declaration_date: self.declaration_date.apply(current.declaration_date),
            applicant_note: self.applicant_note.apply(current.applicant_note),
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

/// Update.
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

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/united-kingdom-vehicle-registration-application/united_kingdom_vehicle_registration_applications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
