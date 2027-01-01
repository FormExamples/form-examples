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
    pub takes_psychiatric_medications: String,
    pub takes_other_medications: String,
    pub medication_adherence: String,
    #[validate(length(max = TEXT_MAX))]
    pub adherence_barriers: String,
    #[validate(length(max = TEXT_MAX))]
    pub side_effects: String,
    pub clozapine_registered: String,
    pub depot_injection: String,
    #[validate(length(max = TEXT_MAX))]
    pub depot_details: String,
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
            takes_psychiatric_medications, takes_other_medications, \
            medication_adherence, adherence_barriers, side_effects, \
            clozapine_registered, depot_injection, depot_details, \
            adverse_drug_reactions, additional_notes) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.takes_psychiatric_medications)
        .bind(&self.takes_other_medications)
        .bind(&self.medication_adherence)
        .bind(&self.adherence_barriers)
        .bind(&self.side_effects)
        .bind(&self.clozapine_registered)
        .bind(&self.depot_injection)
        .bind(&self.depot_details)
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
            takes_psychiatric_medications = $3, takes_other_medications = $4, \
            medication_adherence = $5, adherence_barriers = $6, side_effects = $7, \
            clozapine_registered = $8, depot_injection = $9, depot_details = $10, \
            adverse_drug_reactions = $11, additional_notes = $12, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.takes_psychiatric_medications)
        .bind(&self.takes_other_medications)
        .bind(&self.medication_adherence)
        .bind(&self.adherence_barriers)
        .bind(&self.side_effects)
        .bind(&self.clozapine_registered)
        .bind(&self.depot_injection)
        .bind(&self.depot_details)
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
    pub takes_psychiatric_medications: PatchValue<String>,
    #[serde(default)]
    pub takes_other_medications: PatchValue<String>,
    #[serde(default)]
    pub medication_adherence: PatchValue<String>,
    #[serde(default)]
    pub adherence_barriers: PatchValue<String>,
    #[serde(default)]
    pub side_effects: PatchValue<String>,
    #[serde(default)]
    pub clozapine_registered: PatchValue<String>,
    #[serde(default)]
    pub depot_injection: PatchValue<String>,
    #[serde(default)]
    pub depot_details: PatchValue<String>,
    #[serde(default)]
    pub adverse_drug_reactions: PatchValue<String>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            takes_psychiatric_medications: self.takes_psychiatric_medications.apply(current.takes_psychiatric_medications),
            takes_other_medications: self.takes_other_medications.apply(current.takes_other_medications),
            medication_adherence: self.medication_adherence.apply(current.medication_adherence),
            adherence_barriers: self.adherence_barriers.apply(current.adherence_barriers),
            side_effects: self.side_effects.apply(current.side_effects),
            clozapine_registered: self.clozapine_registered.apply(current.clozapine_registered),
            depot_injection: self.depot_injection.apply(current.depot_injection),
            depot_details: self.depot_details.apply(current.depot_details),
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
        .prefix("api/psychiatry-assessment/assessment_current_medications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
