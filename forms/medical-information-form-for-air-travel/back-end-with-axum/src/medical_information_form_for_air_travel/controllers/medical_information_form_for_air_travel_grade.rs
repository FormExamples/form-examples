#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_information_form_for_air_travel_grades::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub medical_information_form_for_air_travel_id: Uuid,
    pub computed_fitness_band: String,
    pub final_fitness_band: String,
    pub override_reason: String,
    pub desk_recommendation: String,
    #[validate(length(max = TEXT_MAX))]
    pub physician_notes: String,
    #[validate(custom(function = "plausible_date"))]
    pub valid_until: Option<Date>,
    pub signed_at: Option<DateTimeWithTimeZone>,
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
            "INSERT INTO medical_information_form_for_air_travel_grades \
            (medical_information_form_for_air_travel_id, computed_fitness_band, \
            final_fitness_band, override_reason, desk_recommendation, physician_notes, \
            valid_until, signed_at, graded_at, provisional, missing_items) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, FALSE), COALESCE($11, '[]')) \
            RETURNING *",
        )
        .bind(self.medical_information_form_for_air_travel_id)
        .bind(&self.computed_fitness_band)
        .bind(&self.final_fitness_band)
        .bind(&self.override_reason)
        .bind(&self.desk_recommendation)
        .bind(&self.physician_notes)
        .bind(self.valid_until)
        .bind(self.signed_at)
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
            "UPDATE medical_information_form_for_air_travel_grades SET \
            medical_information_form_for_air_travel_id = $2, computed_fitness_band = $3, \
            final_fitness_band = $4, override_reason = $5, desk_recommendation = $6, \
            physician_notes = $7, valid_until = $8, signed_at = $9, graded_at = $10, \
            provisional = COALESCE($11, provisional), missing_items = COALESCE($12, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.medical_information_form_for_air_travel_id)
        .bind(&self.computed_fitness_band)
        .bind(&self.final_fitness_band)
        .bind(&self.override_reason)
        .bind(&self.desk_recommendation)
        .bind(&self.physician_notes)
        .bind(self.valid_until)
        .bind(self.signed_at)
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
    pub medical_information_form_for_air_travel_id: PatchValue<Uuid>,
    #[serde(default)]
    pub computed_fitness_band: PatchValue<String>,
    #[serde(default)]
    pub final_fitness_band: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub desk_recommendation: PatchValue<String>,
    #[serde(default)]
    pub physician_notes: PatchValue<String>,
    #[serde(default)]
    pub valid_until: PatchNullable<Date>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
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
            medical_information_form_for_air_travel_id: self.medical_information_form_for_air_travel_id.apply(current.medical_information_form_for_air_travel_id),
            computed_fitness_band: self.computed_fitness_band.apply(current.computed_fitness_band),
            final_fitness_band: self.final_fitness_band.apply(current.final_fitness_band),
            override_reason: self.override_reason.apply(current.override_reason),
            desk_recommendation: self.desk_recommendation.apply(current.desk_recommendation),
            physician_notes: self.physician_notes.apply(current.physician_notes),
            valid_until: self.valid_until.apply(current.valid_until),
            signed_at: self.signed_at.apply(current.signed_at),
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
        .prefix("api/medical-information-form-for-air-travel/medical_information_form_for_air_travel_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
