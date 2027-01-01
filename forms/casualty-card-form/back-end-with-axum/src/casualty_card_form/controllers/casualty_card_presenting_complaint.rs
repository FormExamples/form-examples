#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::casualty_card_presenting_complaints::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub chief_complaint: String,
    #[validate(length(max = TEXT_MAX))]
    pub history_of_presenting_complaint: String,
    #[validate(length(max = TEXT_MAX))]
    pub onset: String,
    #[validate(length(max = TEXT_MAX))]
    pub duration: String,
    #[validate(length(max = TEXT_MAX))]
    pub character: String,
    #[validate(length(max = TEXT_MAX))]
    pub severity: String,
    #[validate(length(max = TEXT_MAX))]
    pub location: String,
    #[validate(length(max = TEXT_MAX))]
    pub radiation: String,
    #[validate(length(max = TEXT_MAX))]
    pub aggravating_factors: String,
    #[validate(length(max = TEXT_MAX))]
    pub relieving_factors: String,
    #[validate(length(max = TEXT_MAX))]
    pub associated_symptoms: String,
    #[validate(length(max = TEXT_MAX))]
    pub previous_episodes: String,
    #[validate(length(max = TEXT_MAX))]
    pub treatment_prior_to_arrival: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO casualty_card_presenting_complaints (casualty_card_id, \
            chief_complaint, history_of_presenting_complaint, onset, duration, \
            character, severity, location, radiation, aggravating_factors, \
            relieving_factors, associated_symptoms, previous_episodes, \
            treatment_prior_to_arrival) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(&self.chief_complaint)
        .bind(&self.history_of_presenting_complaint)
        .bind(&self.onset)
        .bind(&self.duration)
        .bind(&self.character)
        .bind(&self.severity)
        .bind(&self.location)
        .bind(&self.radiation)
        .bind(&self.aggravating_factors)
        .bind(&self.relieving_factors)
        .bind(&self.associated_symptoms)
        .bind(&self.previous_episodes)
        .bind(&self.treatment_prior_to_arrival)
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
            "UPDATE casualty_card_presenting_complaints SET casualty_card_id = $2, \
            chief_complaint = $3, history_of_presenting_complaint = $4, onset = $5, \
            duration = $6, character = $7, severity = $8, location = $9, radiation = \
            $10, aggravating_factors = $11, relieving_factors = $12, associated_symptoms \
            = $13, previous_episodes = $14, treatment_prior_to_arrival = $15, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(&self.chief_complaint)
        .bind(&self.history_of_presenting_complaint)
        .bind(&self.onset)
        .bind(&self.duration)
        .bind(&self.character)
        .bind(&self.severity)
        .bind(&self.location)
        .bind(&self.radiation)
        .bind(&self.aggravating_factors)
        .bind(&self.relieving_factors)
        .bind(&self.associated_symptoms)
        .bind(&self.previous_episodes)
        .bind(&self.treatment_prior_to_arrival)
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
    pub casualty_card_id: PatchValue<Uuid>,
    #[serde(default)]
    pub chief_complaint: PatchValue<String>,
    #[serde(default)]
    pub history_of_presenting_complaint: PatchValue<String>,
    #[serde(default)]
    pub onset: PatchValue<String>,
    #[serde(default)]
    pub duration: PatchValue<String>,
    #[serde(default)]
    pub character: PatchValue<String>,
    #[serde(default)]
    pub severity: PatchValue<String>,
    #[serde(default)]
    pub location: PatchValue<String>,
    #[serde(default)]
    pub radiation: PatchValue<String>,
    #[serde(default)]
    pub aggravating_factors: PatchValue<String>,
    #[serde(default)]
    pub relieving_factors: PatchValue<String>,
    #[serde(default)]
    pub associated_symptoms: PatchValue<String>,
    #[serde(default)]
    pub previous_episodes: PatchValue<String>,
    #[serde(default)]
    pub treatment_prior_to_arrival: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            chief_complaint: self.chief_complaint.apply(current.chief_complaint),
            history_of_presenting_complaint: self.history_of_presenting_complaint.apply(current.history_of_presenting_complaint),
            onset: self.onset.apply(current.onset),
            duration: self.duration.apply(current.duration),
            character: self.character.apply(current.character),
            severity: self.severity.apply(current.severity),
            location: self.location.apply(current.location),
            radiation: self.radiation.apply(current.radiation),
            aggravating_factors: self.aggravating_factors.apply(current.aggravating_factors),
            relieving_factors: self.relieving_factors.apply(current.relieving_factors),
            associated_symptoms: self.associated_symptoms.apply(current.associated_symptoms),
            previous_episodes: self.previous_episodes.apply(current.previous_episodes),
            treatment_prior_to_arrival: self.treatment_prior_to_arrival.apply(current.treatment_prior_to_arrival),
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
        .prefix("api/casualty-card-form/casualty_card_presenting_complaints/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
