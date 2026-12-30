//! Eye prescription grade rule module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::eye_prescription_grade_rules::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Eye prescription grade id.
    pub eye_prescription_grade_id: Uuid,
    /// Rule id.
    pub rule_id: String,
    /// Instrument.
    pub instrument: String,
    /// Eye.
    pub eye: String,
    /// Class.
    pub class: String,
    /// Category.
    pub category: String,
    /// Description.
    pub description: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO eye_prescription_grade_rules (eye_prescription_grade_id, \
            rule_id, instrument, eye, class, category, description) VALUES ($1, $2, $3, \
            $4, $5, $6, $7) RETURNING *",
        )
        .bind(self.eye_prescription_grade_id)
        .bind(&self.rule_id)
        .bind(&self.instrument)
        .bind(&self.eye)
        .bind(&self.class)
        .bind(&self.category)
        .bind(&self.description)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE eye_prescription_grade_rules SET eye_prescription_grade_id = $2, \
            rule_id = $3, instrument = $4, eye = $5, class = $6, category = $7, \
            description = $8, updated_at = now() WHERE id = $1 AND deleted_at IS NULL \
            RETURNING *",
        )
        .bind(id)
        .bind(self.eye_prescription_grade_id)
        .bind(&self.rule_id)
        .bind(&self.instrument)
        .bind(&self.eye)
        .bind(&self.class)
        .bind(&self.category)
        .bind(&self.description)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub eye_prescription_grade_id: PatchValue<Uuid>,
    #[serde(default)]
    pub rule_id: PatchValue<String>,
    #[serde(default)]
    pub instrument: PatchValue<String>,
    #[serde(default)]
    pub eye: PatchValue<String>,
    #[serde(default)]
    pub class: PatchValue<String>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            eye_prescription_grade_id: self.eye_prescription_grade_id.apply(current.eye_prescription_grade_id),
            rule_id: self.rule_id.apply(current.rule_id),
            instrument: self.instrument.apply(current.instrument),
            eye: self.eye.apply(current.eye),
            class: self.class.apply(current.class),
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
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
        .prefix("api/eye-prescription/eye_prescription_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
