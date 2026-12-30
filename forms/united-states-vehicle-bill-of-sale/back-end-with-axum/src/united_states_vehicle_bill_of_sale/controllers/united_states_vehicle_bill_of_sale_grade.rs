//! United states vehicle bill of sale grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_states_vehicle_bill_of_sale_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// United states vehicle bill of sale ID.
    pub united_states_vehicle_bill_of_sale_id: Uuid,
    /// Completeness class.
    pub completeness_class: String,
    /// Odometer disclosure exempt.
    #[validate(length(max = TEXT_MAX))]
    pub odometer_disclosure_exempt: String,
    /// State rule known.
    pub state_rule_known: String,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Provisional.
    #[serde(default)]
    pub provisional: Option<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO united_states_vehicle_bill_of_sale_grades \
            (united_states_vehicle_bill_of_sale_id, completeness_class, \
            odometer_disclosure_exempt, state_rule_known, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, COALESCE($6, FALSE), COALESCE($7, \
            '[]')) RETURNING *",
        )
        .bind(self.united_states_vehicle_bill_of_sale_id)
        .bind(&self.completeness_class)
        .bind(&self.odometer_disclosure_exempt)
        .bind(&self.state_rule_known)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE united_states_vehicle_bill_of_sale_grades SET \
            united_states_vehicle_bill_of_sale_id = $2, completeness_class = $3, \
            odometer_disclosure_exempt = $4, state_rule_known = $5, graded_at = $6, \
            provisional = COALESCE($7, provisional), missing_items = COALESCE($8, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL \
            RETURNING *",
        )
        .bind(id)
        .bind(self.united_states_vehicle_bill_of_sale_id)
        .bind(&self.completeness_class)
        .bind(&self.odometer_disclosure_exempt)
        .bind(&self.state_rule_known)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
    pub united_states_vehicle_bill_of_sale_id: PatchValue<Uuid>,
    #[serde(default)]
    pub completeness_class: PatchValue<String>,
    #[serde(default)]
    pub odometer_disclosure_exempt: PatchValue<String>,
    #[serde(default)]
    pub state_rule_known: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            united_states_vehicle_bill_of_sale_id: self.united_states_vehicle_bill_of_sale_id.apply(current.united_states_vehicle_bill_of_sale_id),
            completeness_class: self.completeness_class.apply(current.completeness_class),
            odometer_disclosure_exempt: self.odometer_disclosure_exempt.apply(current.odometer_disclosure_exempt),
            state_rule_known: self.state_rule_known.apply(current.state_rule_known),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
        }
    }
}

#[debug_handler]
pub async fn merge_patch(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(patch): Json<PatchParams>,
) -> Result<Response> {
    let existing = load_item(&ctx, id).await?;
    let merged = patch.apply_to(existing);
    merged.validate().map_err(|e| unprocessable(&e))?;
    let item = merged.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

/// Update.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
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
        .prefix("api/united-states-vehicle-bill-of-sale/united_states_vehicle_bill_of_sale_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
