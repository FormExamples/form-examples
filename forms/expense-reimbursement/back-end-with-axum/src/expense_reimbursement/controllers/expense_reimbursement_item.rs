#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::expense_reimbursement_items::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub expense_reimbursement_id: Uuid,
    pub line_number: i32,
    #[validate(custom(function = "plausible_date"))]
    pub expense_date: Option<Date>,
    pub category: String,
    pub description: String,
    pub merchant: String,
    pub currency_as_iso_4217: String,
    #[validate(range(min = -9999999999.99, max = 9999999999.99))]
    pub amount: Option<f64>,
    #[validate(range(min = -9999999999.99, max = 9999999999.99))]
    pub vat_amount: Option<f64>,
    #[validate(range(min = -999999.999999, max = 999999.999999))]
    pub exchange_rate_to_claim_currency: Option<f64>,
    pub payment_method: String,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub mileage_distance_miles: Option<f64>,
    pub receipt_attached: bool,
    pub receipt_reference: String,
    pub receipt_missing_reason: String,
    pub prior_approval_obtained: bool,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO expense_reimbursement_items (expense_reimbursement_id, \
            line_number, expense_date, category, description, merchant, \
            currency_as_iso_4217, amount, vat_amount, exchange_rate_to_claim_currency, \
            payment_method, mileage_distance_miles, receipt_attached, receipt_reference, \
            receipt_missing_reason, prior_approval_obtained) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(self.expense_reimbursement_id)
        .bind(self.line_number)
        .bind(self.expense_date)
        .bind(&self.category)
        .bind(&self.description)
        .bind(&self.merchant)
        .bind(&self.currency_as_iso_4217)
        .bind(self.amount)
        .bind(self.vat_amount)
        .bind(self.exchange_rate_to_claim_currency)
        .bind(&self.payment_method)
        .bind(self.mileage_distance_miles)
        .bind(self.receipt_attached)
        .bind(&self.receipt_reference)
        .bind(&self.receipt_missing_reason)
        .bind(self.prior_approval_obtained)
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
            "UPDATE expense_reimbursement_items SET expense_reimbursement_id = $2, \
            line_number = $3, expense_date = $4, category = $5, description = $6, \
            merchant = $7, currency_as_iso_4217 = $8, amount = $9, vat_amount = $10, \
            exchange_rate_to_claim_currency = $11, payment_method = $12, \
            mileage_distance_miles = $13, receipt_attached = $14, receipt_reference = \
            $15, receipt_missing_reason = $16, prior_approval_obtained = $17, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.expense_reimbursement_id)
        .bind(self.line_number)
        .bind(self.expense_date)
        .bind(&self.category)
        .bind(&self.description)
        .bind(&self.merchant)
        .bind(&self.currency_as_iso_4217)
        .bind(self.amount)
        .bind(self.vat_amount)
        .bind(self.exchange_rate_to_claim_currency)
        .bind(&self.payment_method)
        .bind(self.mileage_distance_miles)
        .bind(self.receipt_attached)
        .bind(&self.receipt_reference)
        .bind(&self.receipt_missing_reason)
        .bind(self.prior_approval_obtained)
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
    pub expense_reimbursement_id: PatchValue<Uuid>,
    #[serde(default)]
    pub line_number: PatchValue<i32>,
    #[serde(default)]
    pub expense_date: PatchNullable<Date>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
    #[serde(default)]
    pub merchant: PatchValue<String>,
    #[serde(default)]
    pub currency_as_iso_4217: PatchValue<String>,
    #[serde(default)]
    pub amount: PatchNullable<f64>,
    #[serde(default)]
    pub vat_amount: PatchNullable<f64>,
    #[serde(default)]
    pub exchange_rate_to_claim_currency: PatchNullable<f64>,
    #[serde(default)]
    pub payment_method: PatchValue<String>,
    #[serde(default)]
    pub mileage_distance_miles: PatchNullable<f64>,
    #[serde(default)]
    pub receipt_attached: PatchValue<bool>,
    #[serde(default)]
    pub receipt_reference: PatchValue<String>,
    #[serde(default)]
    pub receipt_missing_reason: PatchValue<String>,
    #[serde(default)]
    pub prior_approval_obtained: PatchValue<bool>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            expense_reimbursement_id: self.expense_reimbursement_id.apply(current.expense_reimbursement_id),
            line_number: self.line_number.apply(current.line_number),
            expense_date: self.expense_date.apply(current.expense_date),
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
            merchant: self.merchant.apply(current.merchant),
            currency_as_iso_4217: self.currency_as_iso_4217.apply(current.currency_as_iso_4217),
            amount: self.amount.apply(current.amount),
            vat_amount: self.vat_amount.apply(current.vat_amount),
            exchange_rate_to_claim_currency: self.exchange_rate_to_claim_currency.apply(current.exchange_rate_to_claim_currency),
            payment_method: self.payment_method.apply(current.payment_method),
            mileage_distance_miles: self.mileage_distance_miles.apply(current.mileage_distance_miles),
            receipt_attached: self.receipt_attached.apply(current.receipt_attached),
            receipt_reference: self.receipt_reference.apply(current.receipt_reference),
            receipt_missing_reason: self.receipt_missing_reason.apply(current.receipt_missing_reason),
            prior_approval_obtained: self.prior_approval_obtained.apply(current.prior_approval_obtained),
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
        .prefix("api/expense-reimbursement/expense_reimbursement_items/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
