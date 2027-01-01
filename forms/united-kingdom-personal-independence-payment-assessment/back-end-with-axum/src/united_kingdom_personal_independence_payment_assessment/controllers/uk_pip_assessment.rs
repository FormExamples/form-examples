#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::uk_pip_assessments::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub preparing_food: String,
    pub taking_nutrition: String,
    pub managing_therapy: String,
    pub washing_bathing: String,
    pub managing_toilet: String,
    pub dressing_undressing: String,
    pub communicating_verbally: String,
    pub reading_understanding: String,
    pub engaging_face_to_face: String,
    pub budgeting_decisions: String,
    pub planning_following_journeys: String,
    pub moving_around: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO uk_pip_assessments (status, patient_identifier, assessed_at, care_setting, preparing_food, taking_nutrition, managing_therapy, washing_bathing, managing_toilet, dressing_undressing, communicating_verbally, reading_understanding, engaging_face_to_face, budgeting_decisions, planning_following_journeys, moving_around, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.preparing_food)
        .bind(&self.taking_nutrition)
        .bind(&self.managing_therapy)
        .bind(&self.washing_bathing)
        .bind(&self.managing_toilet)
        .bind(&self.dressing_undressing)
        .bind(&self.communicating_verbally)
        .bind(&self.reading_understanding)
        .bind(&self.engaging_face_to_face)
        .bind(&self.budgeting_decisions)
        .bind(&self.planning_following_journeys)
        .bind(&self.moving_around)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .fetch_one(db)
        .await
    }

    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE uk_pip_assessments SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, preparing_food = $6, taking_nutrition = $7, managing_therapy = $8, washing_bathing = $9, managing_toilet = $10, dressing_undressing = $11, communicating_verbally = $12, reading_understanding = $13, engaging_face_to_face = $14, budgeting_decisions = $15, planning_following_journeys = $16, moving_around = $17, clinical_notes = $18, patient_id = $19, clinician_id = $20, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($21::timestamptz IS NULL OR updated_at = $21) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.preparing_food)
        .bind(&self.taking_nutrition)
        .bind(&self.managing_therapy)
        .bind(&self.washing_bathing)
        .bind(&self.managing_toilet)
        .bind(&self.dressing_undressing)
        .bind(&self.communicating_verbally)
        .bind(&self.reading_understanding)
        .bind(&self.engaging_face_to_face)
        .bind(&self.budgeting_decisions)
        .bind(&self.planning_following_journeys)
        .bind(&self.moving_around)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub preparing_food: PatchValue<String>,
    #[serde(default)]
    pub taking_nutrition: PatchValue<String>,
    #[serde(default)]
    pub managing_therapy: PatchValue<String>,
    #[serde(default)]
    pub washing_bathing: PatchValue<String>,
    #[serde(default)]
    pub managing_toilet: PatchValue<String>,
    #[serde(default)]
    pub dressing_undressing: PatchValue<String>,
    #[serde(default)]
    pub communicating_verbally: PatchValue<String>,
    #[serde(default)]
    pub reading_understanding: PatchValue<String>,
    #[serde(default)]
    pub engaging_face_to_face: PatchValue<String>,
    #[serde(default)]
    pub budgeting_decisions: PatchValue<String>,
    #[serde(default)]
    pub planning_following_journeys: PatchValue<String>,
    #[serde(default)]
    pub moving_around: PatchValue<String>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            preparing_food: self.preparing_food.apply(current.preparing_food),
            taking_nutrition: self.taking_nutrition.apply(current.taking_nutrition),
            managing_therapy: self.managing_therapy.apply(current.managing_therapy),
            washing_bathing: self.washing_bathing.apply(current.washing_bathing),
            managing_toilet: self.managing_toilet.apply(current.managing_toilet),
            dressing_undressing: self.dressing_undressing.apply(current.dressing_undressing),
            communicating_verbally: self.communicating_verbally.apply(current.communicating_verbally),
            reading_understanding: self.reading_understanding.apply(current.reading_understanding),
            engaging_face_to_face: self.engaging_face_to_face.apply(current.engaging_face_to_face),
            budgeting_decisions: self.budgeting_decisions.apply(current.budgeting_decisions),
            planning_following_journeys: self.planning_following_journeys.apply(current.planning_following_journeys),
            moving_around: self.moving_around.apply(current.moving_around),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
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
        .prefix("api/united-kingdom-personal-independence-payment-assessment/uk_pip_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
