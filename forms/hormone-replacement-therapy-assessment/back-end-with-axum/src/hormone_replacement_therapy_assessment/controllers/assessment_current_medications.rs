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
    pub takes_regular_medications: String,
    pub current_hrt: String,
    pub current_hrt_type: String,
    pub current_hrt_route: String,
    pub current_hrt_duration: String,
    pub previous_hrt: String,
    #[validate(length(max = TEXT_MAX))]
    pub previous_hrt_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub reason_for_stopping_hrt: String,
    pub takes_herbal_supplements: String,
    #[validate(length(max = TEXT_MAX))]
    pub herbal_supplement_details: String,
    pub takes_anticoagulants: String,
    #[validate(length(max = TEXT_MAX))]
    pub anticoagulant_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub medication_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_current_medications (assessment_id, \
            takes_regular_medications, current_hrt, current_hrt_type, current_hrt_route, \
            current_hrt_duration, previous_hrt, previous_hrt_details, \
            reason_for_stopping_hrt, takes_herbal_supplements, \
            herbal_supplement_details, takes_anticoagulants, anticoagulant_details, \
            medication_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.takes_regular_medications)
        .bind(&self.current_hrt)
        .bind(&self.current_hrt_type)
        .bind(&self.current_hrt_route)
        .bind(&self.current_hrt_duration)
        .bind(&self.previous_hrt)
        .bind(&self.previous_hrt_details)
        .bind(&self.reason_for_stopping_hrt)
        .bind(&self.takes_herbal_supplements)
        .bind(&self.herbal_supplement_details)
        .bind(&self.takes_anticoagulants)
        .bind(&self.anticoagulant_details)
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
            takes_regular_medications = $3, current_hrt = $4, current_hrt_type = $5, \
            current_hrt_route = $6, current_hrt_duration = $7, previous_hrt = $8, \
            previous_hrt_details = $9, reason_for_stopping_hrt = $10, \
            takes_herbal_supplements = $11, herbal_supplement_details = $12, \
            takes_anticoagulants = $13, anticoagulant_details = $14, medication_notes = \
            $15, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.takes_regular_medications)
        .bind(&self.current_hrt)
        .bind(&self.current_hrt_type)
        .bind(&self.current_hrt_route)
        .bind(&self.current_hrt_duration)
        .bind(&self.previous_hrt)
        .bind(&self.previous_hrt_details)
        .bind(&self.reason_for_stopping_hrt)
        .bind(&self.takes_herbal_supplements)
        .bind(&self.herbal_supplement_details)
        .bind(&self.takes_anticoagulants)
        .bind(&self.anticoagulant_details)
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
    pub takes_regular_medications: PatchValue<String>,
    #[serde(default)]
    pub current_hrt: PatchValue<String>,
    #[serde(default)]
    pub current_hrt_type: PatchValue<String>,
    #[serde(default)]
    pub current_hrt_route: PatchValue<String>,
    #[serde(default)]
    pub current_hrt_duration: PatchValue<String>,
    #[serde(default)]
    pub previous_hrt: PatchValue<String>,
    #[serde(default)]
    pub previous_hrt_details: PatchValue<String>,
    #[serde(default)]
    pub reason_for_stopping_hrt: PatchValue<String>,
    #[serde(default)]
    pub takes_herbal_supplements: PatchValue<String>,
    #[serde(default)]
    pub herbal_supplement_details: PatchValue<String>,
    #[serde(default)]
    pub takes_anticoagulants: PatchValue<String>,
    #[serde(default)]
    pub anticoagulant_details: PatchValue<String>,
    #[serde(default)]
    pub medication_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            takes_regular_medications: self.takes_regular_medications.apply(current.takes_regular_medications),
            current_hrt: self.current_hrt.apply(current.current_hrt),
            current_hrt_type: self.current_hrt_type.apply(current.current_hrt_type),
            current_hrt_route: self.current_hrt_route.apply(current.current_hrt_route),
            current_hrt_duration: self.current_hrt_duration.apply(current.current_hrt_duration),
            previous_hrt: self.previous_hrt.apply(current.previous_hrt),
            previous_hrt_details: self.previous_hrt_details.apply(current.previous_hrt_details),
            reason_for_stopping_hrt: self.reason_for_stopping_hrt.apply(current.reason_for_stopping_hrt),
            takes_herbal_supplements: self.takes_herbal_supplements.apply(current.takes_herbal_supplements),
            herbal_supplement_details: self.herbal_supplement_details.apply(current.herbal_supplement_details),
            takes_anticoagulants: self.takes_anticoagulants.apply(current.takes_anticoagulants),
            anticoagulant_details: self.anticoagulant_details.apply(current.anticoagulant_details),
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
        .prefix("api/hormone-replacement-therapy-assessment/assessment_current_medications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
