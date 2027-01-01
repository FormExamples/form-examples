#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_current_medications::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub takes_respiratory_medications: String,
    pub inhaler_use: String,
    pub inhaler_technique_assessed: String,
    pub inhaler_technique_adequate: String,
    pub long_term_oxygen_therapy: String,
    pub nebuliser_use: String,
    pub takes_other_medications: String,
    pub medication_adherence: String,
    #[validate(length(max = TEXT_MAX))]
    pub adverse_drug_reactions: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_current_medications (assessment_id, \
            takes_respiratory_medications, inhaler_use, inhaler_technique_assessed, \
            inhaler_technique_adequate, long_term_oxygen_therapy, nebuliser_use, \
            takes_other_medications, medication_adherence, adverse_drug_reactions, \
            additional_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) \
            RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.takes_respiratory_medications)
        .bind(&self.inhaler_use)
        .bind(&self.inhaler_technique_assessed)
        .bind(&self.inhaler_technique_adequate)
        .bind(&self.long_term_oxygen_therapy)
        .bind(&self.nebuliser_use)
        .bind(&self.takes_other_medications)
        .bind(&self.medication_adherence)
        .bind(&self.adverse_drug_reactions)
        .bind(&self.additional_notes)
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
            "UPDATE assessment_current_medications SET assessment_id = $2, \
            takes_respiratory_medications = $3, inhaler_use = $4, \
            inhaler_technique_assessed = $5, inhaler_technique_adequate = $6, \
            long_term_oxygen_therapy = $7, nebuliser_use = $8, takes_other_medications = \
            $9, medication_adherence = $10, adverse_drug_reactions = $11, \
            additional_notes = $12, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.takes_respiratory_medications)
        .bind(&self.inhaler_use)
        .bind(&self.inhaler_technique_assessed)
        .bind(&self.inhaler_technique_adequate)
        .bind(&self.long_term_oxygen_therapy)
        .bind(&self.nebuliser_use)
        .bind(&self.takes_other_medications)
        .bind(&self.medication_adherence)
        .bind(&self.adverse_drug_reactions)
        .bind(&self.additional_notes)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub takes_respiratory_medications: PatchValue<String>,
    #[serde(default)]
    pub inhaler_use: PatchValue<String>,
    #[serde(default)]
    pub inhaler_technique_assessed: PatchValue<String>,
    #[serde(default)]
    pub inhaler_technique_adequate: PatchValue<String>,
    #[serde(default)]
    pub long_term_oxygen_therapy: PatchValue<String>,
    #[serde(default)]
    pub nebuliser_use: PatchValue<String>,
    #[serde(default)]
    pub takes_other_medications: PatchValue<String>,
    #[serde(default)]
    pub medication_adherence: PatchValue<String>,
    #[serde(default)]
    pub adverse_drug_reactions: PatchValue<String>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            takes_respiratory_medications: self.takes_respiratory_medications.apply(current.takes_respiratory_medications),
            inhaler_use: self.inhaler_use.apply(current.inhaler_use),
            inhaler_technique_assessed: self.inhaler_technique_assessed.apply(current.inhaler_technique_assessed),
            inhaler_technique_adequate: self.inhaler_technique_adequate.apply(current.inhaler_technique_adequate),
            long_term_oxygen_therapy: self.long_term_oxygen_therapy.apply(current.long_term_oxygen_therapy),
            nebuliser_use: self.nebuliser_use.apply(current.nebuliser_use),
            takes_other_medications: self.takes_other_medications.apply(current.takes_other_medications),
            medication_adherence: self.medication_adherence.apply(current.medication_adherence),
            adverse_drug_reactions: self.adverse_drug_reactions.apply(current.adverse_drug_reactions),
            additional_notes: self.additional_notes.apply(current.additional_notes),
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
        .prefix("api/respirology-assessment/assessment_current_medications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
