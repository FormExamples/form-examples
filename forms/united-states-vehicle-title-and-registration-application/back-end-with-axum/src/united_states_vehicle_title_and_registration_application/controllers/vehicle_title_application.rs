//! Vehicle title application module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::vehicle_title_applications::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Applicant id.
    pub applicant_id: Uuid,
    /// Lienholder id.
    pub lienholder_id: Option<Uuid>,
    /// State.
    pub state: String,
    /// Transaction type.
    pub transaction_type: String,
    /// Vehicle condition.
    pub vehicle_condition: String,
    /// Acquisition method.
    pub acquisition_method: String,
    /// Out of state transfer.
    pub out_of_state_transfer: String,
    /// Previous state.
    pub previous_state: String,
    /// Acquisition date.
    #[validate(custom(function = "plausible_date"))]
    pub acquisition_date: Option<Date>,
    /// Application date.
    #[validate(custom(function = "plausible_date"))]
    pub application_date: Option<Date>,
    /// Owner name.
    #[validate(length(max = TEXT_MAX))]
    pub owner_name: String,
    /// Co owner name.
    #[validate(length(max = TEXT_MAX))]
    pub co_owner_name: String,
    /// Co owner conjunction.
    pub co_owner_conjunction: String,
    /// Owner type.
    pub owner_type: String,
    /// Identification type.
    pub identification_type: String,
    /// Identification number.
    #[validate(length(max = TEXT_MAX))]
    pub identification_number: String,
    /// Mailing address.
    #[validate(length(max = TEXT_MAX))]
    pub mailing_address: String,
    /// Owner signed.
    pub owner_signed: String,
    /// Co owner signed.
    pub co_owner_signed: String,
    /// Vin.
    pub vin: String,
    /// Model year.
    pub model_year: Option<i32>,
    /// Make.
    #[validate(length(max = TEXT_MAX))]
    pub make: String,
    /// Model.
    #[validate(length(max = TEXT_MAX))]
    pub model: String,
    /// Body type.
    #[validate(length(max = TEXT_MAX))]
    pub body_type: String,
    /// Vehicle class.
    pub vehicle_class: String,
    /// Fuel type.
    pub fuel_type: String,
    /// Gvwr lbs.
    pub gvwr_lbs: Option<i32>,
    /// Color.
    #[validate(length(max = TEXT_MAX))]
    pub color: String,
    /// Odometer reading.
    pub odometer_reading: Option<i32>,
    /// Odometer status.
    pub odometer_status: String,
    /// Seller odometer statement.
    pub seller_odometer_statement: String,
    /// Buyer odometer acknowledged.
    pub buyer_odometer_acknowledged: String,
    /// Title document.
    pub title_document: String,
    /// Prior title surrendered.
    pub prior_title_surrendered: String,
    /// Title brand.
    pub title_brand: String,
    /// Brand disclosed.
    pub brand_disclosed: String,
    /// Nmvtis check.
    pub nmvtis_check: String,
    /// Brand inspection.
    pub brand_inspection: String,
    /// Lien status.
    pub lien_status: String,
    /// Lienholder name.
    #[validate(length(max = TEXT_MAX))]
    pub lienholder_name: String,
    /// Lien electronic.
    pub lien_electronic: String,
    /// Insurance proof.
    pub insurance_proof: String,
    /// Insurance expiry date.
    #[validate(custom(function = "plausible_date"))]
    pub insurance_expiry_date: Option<Date>,
    /// Emissions inspection.
    pub emissions_inspection: String,
    /// Safety inspection.
    pub safety_inspection: String,
    /// Vin verification.
    pub vin_verification: String,
    /// Purchase price usd.
    #[validate(range(min = -9999999999.99, max = 9999999999.99))]
    pub purchase_price_usd: Option<f64>,
    /// Sales tax status.
    pub sales_tax_status: String,
    /// Sales tax rate percent.
    #[validate(range(min = -999.999, max = 999.999))]
    pub sales_tax_rate_percent: Option<f64>,
    /// Sales tax amount usd.
    #[validate(range(min = -9999999999.99, max = 9999999999.99))]
    pub sales_tax_amount_usd: Option<f64>,
    /// Tax exemption reason.
    #[validate(length(max = TEXT_MAX))]
    pub tax_exemption_reason: String,
    /// Title fee usd.
    #[validate(range(min = -999999.99, max = 999999.99))]
    pub title_fee_usd: Option<f64>,
    /// Registration fee usd.
    #[validate(range(min = -999999.99, max = 999999.99))]
    pub registration_fee_usd: Option<f64>,
    /// Fees tendered.
    pub fees_tendered: String,
    /// Applicant note.
    #[validate(length(max = TEXT_MAX))]
    pub applicant_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO vehicle_title_applications (applicant_id, lienholder_id, state, \
            transaction_type, vehicle_condition, acquisition_method, \
            out_of_state_transfer, previous_state, acquisition_date, application_date, \
            owner_name, co_owner_name, co_owner_conjunction, owner_type, \
            identification_type, identification_number, mailing_address, owner_signed, \
            co_owner_signed, vin, model_year, make, model, body_type, vehicle_class, \
            fuel_type, gvwr_lbs, color, odometer_reading, odometer_status, \
            seller_odometer_statement, buyer_odometer_acknowledged, title_document, \
            prior_title_surrendered, title_brand, brand_disclosed, nmvtis_check, \
            brand_inspection, lien_status, lienholder_name, lien_electronic, \
            insurance_proof, insurance_expiry_date, emissions_inspection, \
            safety_inspection, vin_verification, purchase_price_usd, sales_tax_status, \
            sales_tax_rate_percent, sales_tax_amount_usd, tax_exemption_reason, \
            title_fee_usd, registration_fee_usd, fees_tendered, applicant_note) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, \
            $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, \
            $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, \
            $48, $49, $50, $51, $52, $53, $54, $55) RETURNING *",
        )
        .bind(self.applicant_id)
        .bind(self.lienholder_id)
        .bind(&self.state)
        .bind(&self.transaction_type)
        .bind(&self.vehicle_condition)
        .bind(&self.acquisition_method)
        .bind(&self.out_of_state_transfer)
        .bind(&self.previous_state)
        .bind(self.acquisition_date)
        .bind(self.application_date)
        .bind(&self.owner_name)
        .bind(&self.co_owner_name)
        .bind(&self.co_owner_conjunction)
        .bind(&self.owner_type)
        .bind(&self.identification_type)
        .bind(&self.identification_number)
        .bind(&self.mailing_address)
        .bind(&self.owner_signed)
        .bind(&self.co_owner_signed)
        .bind(&self.vin)
        .bind(self.model_year)
        .bind(&self.make)
        .bind(&self.model)
        .bind(&self.body_type)
        .bind(&self.vehicle_class)
        .bind(&self.fuel_type)
        .bind(self.gvwr_lbs)
        .bind(&self.color)
        .bind(self.odometer_reading)
        .bind(&self.odometer_status)
        .bind(&self.seller_odometer_statement)
        .bind(&self.buyer_odometer_acknowledged)
        .bind(&self.title_document)
        .bind(&self.prior_title_surrendered)
        .bind(&self.title_brand)
        .bind(&self.brand_disclosed)
        .bind(&self.nmvtis_check)
        .bind(&self.brand_inspection)
        .bind(&self.lien_status)
        .bind(&self.lienholder_name)
        .bind(&self.lien_electronic)
        .bind(&self.insurance_proof)
        .bind(self.insurance_expiry_date)
        .bind(&self.emissions_inspection)
        .bind(&self.safety_inspection)
        .bind(&self.vin_verification)
        .bind(self.purchase_price_usd)
        .bind(&self.sales_tax_status)
        .bind(self.sales_tax_rate_percent)
        .bind(self.sales_tax_amount_usd)
        .bind(&self.tax_exemption_reason)
        .bind(self.title_fee_usd)
        .bind(self.registration_fee_usd)
        .bind(&self.fees_tendered)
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
            "UPDATE vehicle_title_applications SET applicant_id = $2, lienholder_id = $3, \
            state = $4, transaction_type = $5, vehicle_condition = $6, \
            acquisition_method = $7, out_of_state_transfer = $8, previous_state = $9, \
            acquisition_date = $10, application_date = $11, owner_name = $12, \
            co_owner_name = $13, co_owner_conjunction = $14, owner_type = $15, \
            identification_type = $16, identification_number = $17, mailing_address = \
            $18, owner_signed = $19, co_owner_signed = $20, vin = $21, model_year = $22, \
            make = $23, model = $24, body_type = $25, vehicle_class = $26, fuel_type = \
            $27, gvwr_lbs = $28, color = $29, odometer_reading = $30, odometer_status = \
            $31, seller_odometer_statement = $32, buyer_odometer_acknowledged = $33, \
            title_document = $34, prior_title_surrendered = $35, title_brand = $36, \
            brand_disclosed = $37, nmvtis_check = $38, brand_inspection = $39, \
            lien_status = $40, lienholder_name = $41, lien_electronic = $42, \
            insurance_proof = $43, insurance_expiry_date = $44, emissions_inspection = \
            $45, safety_inspection = $46, vin_verification = $47, purchase_price_usd = \
            $48, sales_tax_status = $49, sales_tax_rate_percent = $50, \
            sales_tax_amount_usd = $51, tax_exemption_reason = $52, title_fee_usd = $53, \
            registration_fee_usd = $54, fees_tendered = $55, applicant_note = $56, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($57::timestamptz IS NULL OR updated_at = $57) RETURNING *",
        )
        .bind(id)
        .bind(self.applicant_id)
        .bind(self.lienholder_id)
        .bind(&self.state)
        .bind(&self.transaction_type)
        .bind(&self.vehicle_condition)
        .bind(&self.acquisition_method)
        .bind(&self.out_of_state_transfer)
        .bind(&self.previous_state)
        .bind(self.acquisition_date)
        .bind(self.application_date)
        .bind(&self.owner_name)
        .bind(&self.co_owner_name)
        .bind(&self.co_owner_conjunction)
        .bind(&self.owner_type)
        .bind(&self.identification_type)
        .bind(&self.identification_number)
        .bind(&self.mailing_address)
        .bind(&self.owner_signed)
        .bind(&self.co_owner_signed)
        .bind(&self.vin)
        .bind(self.model_year)
        .bind(&self.make)
        .bind(&self.model)
        .bind(&self.body_type)
        .bind(&self.vehicle_class)
        .bind(&self.fuel_type)
        .bind(self.gvwr_lbs)
        .bind(&self.color)
        .bind(self.odometer_reading)
        .bind(&self.odometer_status)
        .bind(&self.seller_odometer_statement)
        .bind(&self.buyer_odometer_acknowledged)
        .bind(&self.title_document)
        .bind(&self.prior_title_surrendered)
        .bind(&self.title_brand)
        .bind(&self.brand_disclosed)
        .bind(&self.nmvtis_check)
        .bind(&self.brand_inspection)
        .bind(&self.lien_status)
        .bind(&self.lienholder_name)
        .bind(&self.lien_electronic)
        .bind(&self.insurance_proof)
        .bind(self.insurance_expiry_date)
        .bind(&self.emissions_inspection)
        .bind(&self.safety_inspection)
        .bind(&self.vin_verification)
        .bind(self.purchase_price_usd)
        .bind(&self.sales_tax_status)
        .bind(self.sales_tax_rate_percent)
        .bind(self.sales_tax_amount_usd)
        .bind(&self.tax_exemption_reason)
        .bind(self.title_fee_usd)
        .bind(self.registration_fee_usd)
        .bind(&self.fees_tendered)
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
    pub lienholder_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub state: PatchValue<String>,
    #[serde(default)]
    pub transaction_type: PatchValue<String>,
    #[serde(default)]
    pub vehicle_condition: PatchValue<String>,
    #[serde(default)]
    pub acquisition_method: PatchValue<String>,
    #[serde(default)]
    pub out_of_state_transfer: PatchValue<String>,
    #[serde(default)]
    pub previous_state: PatchValue<String>,
    #[serde(default)]
    pub acquisition_date: PatchNullable<Date>,
    #[serde(default)]
    pub application_date: PatchNullable<Date>,
    #[serde(default)]
    pub owner_name: PatchValue<String>,
    #[serde(default)]
    pub co_owner_name: PatchValue<String>,
    #[serde(default)]
    pub co_owner_conjunction: PatchValue<String>,
    #[serde(default)]
    pub owner_type: PatchValue<String>,
    #[serde(default)]
    pub identification_type: PatchValue<String>,
    #[serde(default)]
    pub identification_number: PatchValue<String>,
    #[serde(default)]
    pub mailing_address: PatchValue<String>,
    #[serde(default)]
    pub owner_signed: PatchValue<String>,
    #[serde(default)]
    pub co_owner_signed: PatchValue<String>,
    #[serde(default)]
    pub vin: PatchValue<String>,
    #[serde(default)]
    pub model_year: PatchNullable<i32>,
    #[serde(default)]
    pub make: PatchValue<String>,
    #[serde(default)]
    pub model: PatchValue<String>,
    #[serde(default)]
    pub body_type: PatchValue<String>,
    #[serde(default)]
    pub vehicle_class: PatchValue<String>,
    #[serde(default)]
    pub fuel_type: PatchValue<String>,
    #[serde(default)]
    pub gvwr_lbs: PatchNullable<i32>,
    #[serde(default)]
    pub color: PatchValue<String>,
    #[serde(default)]
    pub odometer_reading: PatchNullable<i32>,
    #[serde(default)]
    pub odometer_status: PatchValue<String>,
    #[serde(default)]
    pub seller_odometer_statement: PatchValue<String>,
    #[serde(default)]
    pub buyer_odometer_acknowledged: PatchValue<String>,
    #[serde(default)]
    pub title_document: PatchValue<String>,
    #[serde(default)]
    pub prior_title_surrendered: PatchValue<String>,
    #[serde(default)]
    pub title_brand: PatchValue<String>,
    #[serde(default)]
    pub brand_disclosed: PatchValue<String>,
    #[serde(default)]
    pub nmvtis_check: PatchValue<String>,
    #[serde(default)]
    pub brand_inspection: PatchValue<String>,
    #[serde(default)]
    pub lien_status: PatchValue<String>,
    #[serde(default)]
    pub lienholder_name: PatchValue<String>,
    #[serde(default)]
    pub lien_electronic: PatchValue<String>,
    #[serde(default)]
    pub insurance_proof: PatchValue<String>,
    #[serde(default)]
    pub insurance_expiry_date: PatchNullable<Date>,
    #[serde(default)]
    pub emissions_inspection: PatchValue<String>,
    #[serde(default)]
    pub safety_inspection: PatchValue<String>,
    #[serde(default)]
    pub vin_verification: PatchValue<String>,
    #[serde(default)]
    pub purchase_price_usd: PatchNullable<f64>,
    #[serde(default)]
    pub sales_tax_status: PatchValue<String>,
    #[serde(default)]
    pub sales_tax_rate_percent: PatchNullable<f64>,
    #[serde(default)]
    pub sales_tax_amount_usd: PatchNullable<f64>,
    #[serde(default)]
    pub tax_exemption_reason: PatchValue<String>,
    #[serde(default)]
    pub title_fee_usd: PatchNullable<f64>,
    #[serde(default)]
    pub registration_fee_usd: PatchNullable<f64>,
    #[serde(default)]
    pub fees_tendered: PatchValue<String>,
    #[serde(default)]
    pub applicant_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            applicant_id: self.applicant_id.apply(current.applicant_id),
            lienholder_id: self.lienholder_id.apply(current.lienholder_id),
            state: self.state.apply(current.state),
            transaction_type: self.transaction_type.apply(current.transaction_type),
            vehicle_condition: self.vehicle_condition.apply(current.vehicle_condition),
            acquisition_method: self.acquisition_method.apply(current.acquisition_method),
            out_of_state_transfer: self.out_of_state_transfer.apply(current.out_of_state_transfer),
            previous_state: self.previous_state.apply(current.previous_state),
            acquisition_date: self.acquisition_date.apply(current.acquisition_date),
            application_date: self.application_date.apply(current.application_date),
            owner_name: self.owner_name.apply(current.owner_name),
            co_owner_name: self.co_owner_name.apply(current.co_owner_name),
            co_owner_conjunction: self.co_owner_conjunction.apply(current.co_owner_conjunction),
            owner_type: self.owner_type.apply(current.owner_type),
            identification_type: self.identification_type.apply(current.identification_type),
            identification_number: self.identification_number.apply(current.identification_number),
            mailing_address: self.mailing_address.apply(current.mailing_address),
            owner_signed: self.owner_signed.apply(current.owner_signed),
            co_owner_signed: self.co_owner_signed.apply(current.co_owner_signed),
            vin: self.vin.apply(current.vin),
            model_year: self.model_year.apply(current.model_year),
            make: self.make.apply(current.make),
            model: self.model.apply(current.model),
            body_type: self.body_type.apply(current.body_type),
            vehicle_class: self.vehicle_class.apply(current.vehicle_class),
            fuel_type: self.fuel_type.apply(current.fuel_type),
            gvwr_lbs: self.gvwr_lbs.apply(current.gvwr_lbs),
            color: self.color.apply(current.color),
            odometer_reading: self.odometer_reading.apply(current.odometer_reading),
            odometer_status: self.odometer_status.apply(current.odometer_status),
            seller_odometer_statement: self.seller_odometer_statement.apply(current.seller_odometer_statement),
            buyer_odometer_acknowledged: self.buyer_odometer_acknowledged.apply(current.buyer_odometer_acknowledged),
            title_document: self.title_document.apply(current.title_document),
            prior_title_surrendered: self.prior_title_surrendered.apply(current.prior_title_surrendered),
            title_brand: self.title_brand.apply(current.title_brand),
            brand_disclosed: self.brand_disclosed.apply(current.brand_disclosed),
            nmvtis_check: self.nmvtis_check.apply(current.nmvtis_check),
            brand_inspection: self.brand_inspection.apply(current.brand_inspection),
            lien_status: self.lien_status.apply(current.lien_status),
            lienholder_name: self.lienholder_name.apply(current.lienholder_name),
            lien_electronic: self.lien_electronic.apply(current.lien_electronic),
            insurance_proof: self.insurance_proof.apply(current.insurance_proof),
            insurance_expiry_date: self.insurance_expiry_date.apply(current.insurance_expiry_date),
            emissions_inspection: self.emissions_inspection.apply(current.emissions_inspection),
            safety_inspection: self.safety_inspection.apply(current.safety_inspection),
            vin_verification: self.vin_verification.apply(current.vin_verification),
            purchase_price_usd: self.purchase_price_usd.apply(current.purchase_price_usd),
            sales_tax_status: self.sales_tax_status.apply(current.sales_tax_status),
            sales_tax_rate_percent: self.sales_tax_rate_percent.apply(current.sales_tax_rate_percent),
            sales_tax_amount_usd: self.sales_tax_amount_usd.apply(current.sales_tax_amount_usd),
            tax_exemption_reason: self.tax_exemption_reason.apply(current.tax_exemption_reason),
            title_fee_usd: self.title_fee_usd.apply(current.title_fee_usd),
            registration_fee_usd: self.registration_fee_usd.apply(current.registration_fee_usd),
            fees_tendered: self.fees_tendered.apply(current.fees_tendered),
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
        .prefix("api/united-states-vehicle-title-and-registration-application/vehicle_title_applications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
