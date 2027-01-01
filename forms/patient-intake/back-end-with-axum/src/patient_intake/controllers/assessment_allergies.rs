//! Assessment allergies module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_allergies::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Has drug allergies.
    pub has_drug_allergies: String,
    /// Has food allergies.
    pub has_food_allergies: String,
    /// Has environmental allergies.
    pub has_environmental_allergies: String,
    /// Has latex allergy.
    pub has_latex_allergy: String,
    /// Has contrast allergy.
    pub has_contrast_allergy: String,
    /// Has anaesthetic allergy.
    pub has_anaesthetic_allergy: String,
    /// History of anaphylaxis.
    pub history_of_anaphylaxis: String,
    /// Carries epipen.
    pub carries_epipen: String,
    /// Allergies notes.
    #[validate(length(max = TEXT_MAX))]
    pub allergies_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_allergies (assessment_id, has_drug_allergies, \
            has_food_allergies, has_environmental_allergies, has_latex_allergy, \
            has_contrast_allergy, has_anaesthetic_allergy, history_of_anaphylaxis, \
            carries_epipen, allergies_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            $10) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.has_drug_allergies)
        .bind(&self.has_food_allergies)
        .bind(&self.has_environmental_allergies)
        .bind(&self.has_latex_allergy)
        .bind(&self.has_contrast_allergy)
        .bind(&self.has_anaesthetic_allergy)
        .bind(&self.history_of_anaphylaxis)
        .bind(&self.carries_epipen)
        .bind(&self.allergies_notes)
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
            "UPDATE assessment_allergies SET assessment_id = $2, has_drug_allergies = $3, \
            has_food_allergies = $4, has_environmental_allergies = $5, has_latex_allergy \
            = $6, has_contrast_allergy = $7, has_anaesthetic_allergy = $8, \
            history_of_anaphylaxis = $9, carries_epipen = $10, allergies_notes = $11, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.has_drug_allergies)
        .bind(&self.has_food_allergies)
        .bind(&self.has_environmental_allergies)
        .bind(&self.has_latex_allergy)
        .bind(&self.has_contrast_allergy)
        .bind(&self.has_anaesthetic_allergy)
        .bind(&self.history_of_anaphylaxis)
        .bind(&self.carries_epipen)
        .bind(&self.allergies_notes)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub has_drug_allergies: PatchValue<String>,
    #[serde(default)]
    pub has_food_allergies: PatchValue<String>,
    #[serde(default)]
    pub has_environmental_allergies: PatchValue<String>,
    #[serde(default)]
    pub has_latex_allergy: PatchValue<String>,
    #[serde(default)]
    pub has_contrast_allergy: PatchValue<String>,
    #[serde(default)]
    pub has_anaesthetic_allergy: PatchValue<String>,
    #[serde(default)]
    pub history_of_anaphylaxis: PatchValue<String>,
    #[serde(default)]
    pub carries_epipen: PatchValue<String>,
    #[serde(default)]
    pub allergies_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            has_drug_allergies: self.has_drug_allergies.apply(current.has_drug_allergies),
            has_food_allergies: self.has_food_allergies.apply(current.has_food_allergies),
            has_environmental_allergies: self.has_environmental_allergies.apply(current.has_environmental_allergies),
            has_latex_allergy: self.has_latex_allergy.apply(current.has_latex_allergy),
            has_contrast_allergy: self.has_contrast_allergy.apply(current.has_contrast_allergy),
            has_anaesthetic_allergy: self.has_anaesthetic_allergy.apply(current.has_anaesthetic_allergy),
            history_of_anaphylaxis: self.history_of_anaphylaxis.apply(current.history_of_anaphylaxis),
            carries_epipen: self.carries_epipen.apply(current.carries_epipen),
            allergies_notes: self.allergies_notes.apply(current.allergies_notes),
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
        .prefix("api/patient-intake/assessment_allergies/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
