#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::clinical_reviews::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub post_vaccination_observation: Option<i32>,
    pub immediate_reaction: String,
    #[validate(length(max = TEXT_MAX))]
    pub reaction_details: String,
    #[validate(custom(function = "plausible_date"))]
    pub next_dose_due: Option<Date>,
    pub catch_up_schedule_needed: String,
    pub referral_needed: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_notes: String,
    pub reviewing_clinician: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO clinical_reviews (assessment_id, post_vaccination_observation, \
            immediate_reaction, reaction_details, next_dose_due, \
            catch_up_schedule_needed, referral_needed, clinician_notes, \
            reviewing_clinician) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.post_vaccination_observation)
        .bind(&self.immediate_reaction)
        .bind(&self.reaction_details)
        .bind(self.next_dose_due)
        .bind(&self.catch_up_schedule_needed)
        .bind(&self.referral_needed)
        .bind(&self.clinician_notes)
        .bind(&self.reviewing_clinician)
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
            "UPDATE clinical_reviews SET assessment_id = $2, post_vaccination_observation \
            = $3, immediate_reaction = $4, reaction_details = $5, next_dose_due = $6, \
            catch_up_schedule_needed = $7, referral_needed = $8, clinician_notes = $9, \
            reviewing_clinician = $10, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.post_vaccination_observation)
        .bind(&self.immediate_reaction)
        .bind(&self.reaction_details)
        .bind(self.next_dose_due)
        .bind(&self.catch_up_schedule_needed)
        .bind(&self.referral_needed)
        .bind(&self.clinician_notes)
        .bind(&self.reviewing_clinician)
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
    pub post_vaccination_observation: PatchNullable<i32>,
    #[serde(default)]
    pub immediate_reaction: PatchValue<String>,
    #[serde(default)]
    pub reaction_details: PatchValue<String>,
    #[serde(default)]
    pub next_dose_due: PatchNullable<Date>,
    #[serde(default)]
    pub catch_up_schedule_needed: PatchValue<String>,
    #[serde(default)]
    pub referral_needed: PatchValue<String>,
    #[serde(default)]
    pub clinician_notes: PatchValue<String>,
    #[serde(default)]
    pub reviewing_clinician: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            post_vaccination_observation: self.post_vaccination_observation.apply(current.post_vaccination_observation),
            immediate_reaction: self.immediate_reaction.apply(current.immediate_reaction),
            reaction_details: self.reaction_details.apply(current.reaction_details),
            next_dose_due: self.next_dose_due.apply(current.next_dose_due),
            catch_up_schedule_needed: self.catch_up_schedule_needed.apply(current.catch_up_schedule_needed),
            referral_needed: self.referral_needed.apply(current.referral_needed),
            clinician_notes: self.clinician_notes.apply(current.clinician_notes),
            reviewing_clinician: self.reviewing_clinician.apply(current.reviewing_clinician),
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
        .prefix("api/vaccinations-assessment/clinical_reviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
