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
    pub taking_psychotropic_medication: String,
    pub medication_adherence: String,
    pub side_effects: String,
    #[validate(length(max = TEXT_MAX))]
    pub side_effects_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub over_the_counter_medications: String,
    #[validate(length(max = TEXT_MAX))]
    pub supplements: String,
    #[validate(length(max = TEXT_MAX))]
    pub medication_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_current_medications (assessment_id, \
            taking_psychotropic_medication, medication_adherence, side_effects, \
            side_effects_details, over_the_counter_medications, supplements, \
            medication_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.taking_psychotropic_medication)
        .bind(&self.medication_adherence)
        .bind(&self.side_effects)
        .bind(&self.side_effects_details)
        .bind(&self.over_the_counter_medications)
        .bind(&self.supplements)
        .bind(&self.medication_notes)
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
            taking_psychotropic_medication = $3, medication_adherence = $4, side_effects \
            = $5, side_effects_details = $6, over_the_counter_medications = $7, \
            supplements = $8, medication_notes = $9, updated_at = now() WHERE id = $1 \
            AND deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.taking_psychotropic_medication)
        .bind(&self.medication_adherence)
        .bind(&self.side_effects)
        .bind(&self.side_effects_details)
        .bind(&self.over_the_counter_medications)
        .bind(&self.supplements)
        .bind(&self.medication_notes)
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
    pub taking_psychotropic_medication: PatchValue<String>,
    #[serde(default)]
    pub medication_adherence: PatchValue<String>,
    #[serde(default)]
    pub side_effects: PatchValue<String>,
    #[serde(default)]
    pub side_effects_details: PatchValue<String>,
    #[serde(default)]
    pub over_the_counter_medications: PatchValue<String>,
    #[serde(default)]
    pub supplements: PatchValue<String>,
    #[serde(default)]
    pub medication_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            taking_psychotropic_medication: self.taking_psychotropic_medication.apply(current.taking_psychotropic_medication),
            medication_adherence: self.medication_adherence.apply(current.medication_adherence),
            side_effects: self.side_effects.apply(current.side_effects),
            side_effects_details: self.side_effects_details.apply(current.side_effects_details),
            over_the_counter_medications: self.over_the_counter_medications.apply(current.over_the_counter_medications),
            supplements: self.supplements.apply(current.supplements),
            medication_notes: self.medication_notes.apply(current.medication_notes),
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
        .prefix("api/mental-health-assessment/assessment_current_medications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
