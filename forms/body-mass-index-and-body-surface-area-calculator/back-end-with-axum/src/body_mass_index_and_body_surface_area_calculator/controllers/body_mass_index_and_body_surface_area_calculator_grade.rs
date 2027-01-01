#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::body_mass_index_and_body_surface_area_calculator_grades::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub body_mass_index_and_body_surface_area_calculator_id: Uuid,
    #[validate(range(min = -999.999, max = 999.999))]
    pub bmi: Option<f64>,
    pub bmi_category: String,
    #[validate(range(min = -99.999, max = 99.999))]
    pub bsa_mosteller: Option<f64>,
    #[validate(range(min = -99.999, max = 99.999))]
    pub bsa_du_bois: Option<f64>,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO body_mass_index_and_body_surface_area_calculator_grades \
            (body_mass_index_and_body_surface_area_calculator_id, bmi, bmi_category, \
            bsa_mosteller, bsa_du_bois, graded_at, provisional, missing_items) VALUES \
            ($1, $2, $3, $4, $5, $6, COALESCE($7, FALSE), COALESCE($8, '[]')) RETURNING \
            *",
        )
        .bind(self.body_mass_index_and_body_surface_area_calculator_id)
        .bind(self.bmi)
        .bind(&self.bmi_category)
        .bind(self.bsa_mosteller)
        .bind(self.bsa_du_bois)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
            "UPDATE body_mass_index_and_body_surface_area_calculator_grades SET \
            body_mass_index_and_body_surface_area_calculator_id = $2, bmi = $3, \
            bmi_category = $4, bsa_mosteller = $5, bsa_du_bois = $6, graded_at = $7, \
            provisional = COALESCE($8, provisional), missing_items = COALESCE($9, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.body_mass_index_and_body_surface_area_calculator_id)
        .bind(self.bmi)
        .bind(&self.bmi_category)
        .bind(self.bsa_mosteller)
        .bind(self.bsa_du_bois)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
    pub body_mass_index_and_body_surface_area_calculator_id: PatchValue<Uuid>,
    #[serde(default)]
    pub bmi: PatchNullable<f64>,
    #[serde(default)]
    pub bmi_category: PatchValue<String>,
    #[serde(default)]
    pub bsa_mosteller: PatchNullable<f64>,
    #[serde(default)]
    pub bsa_du_bois: PatchNullable<f64>,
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
            body_mass_index_and_body_surface_area_calculator_id: self.body_mass_index_and_body_surface_area_calculator_id.apply(current.body_mass_index_and_body_surface_area_calculator_id),
            bmi: self.bmi.apply(current.bmi),
            bmi_category: self.bmi_category.apply(current.bmi_category),
            bsa_mosteller: self.bsa_mosteller.apply(current.bsa_mosteller),
            bsa_du_bois: self.bsa_du_bois.apply(current.bsa_du_bois),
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
        .prefix("api/body-mass-index-and-body-surface-area-calculator/body_mass_index_and_body_surface_area_calculator_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
