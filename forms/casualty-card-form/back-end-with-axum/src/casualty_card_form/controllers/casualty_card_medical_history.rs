#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::casualty_card_medical_histories::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub past_medical_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub past_surgical_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub tetanus_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub smoking_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub alcohol_consumption: String,
    #[validate(length(max = TEXT_MAX))]
    pub recreational_drug_use: String,
    #[validate(length(max = TEXT_MAX))]
    pub last_oral_intake: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO casualty_card_medical_histories (casualty_card_id, \
            past_medical_history, past_surgical_history, tetanus_status, smoking_status, \
            alcohol_consumption, recreational_drug_use, last_oral_intake) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(&self.past_medical_history)
        .bind(&self.past_surgical_history)
        .bind(&self.tetanus_status)
        .bind(&self.smoking_status)
        .bind(&self.alcohol_consumption)
        .bind(&self.recreational_drug_use)
        .bind(&self.last_oral_intake)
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
            "UPDATE casualty_card_medical_histories SET casualty_card_id = $2, \
            past_medical_history = $3, past_surgical_history = $4, tetanus_status = $5, \
            smoking_status = $6, alcohol_consumption = $7, recreational_drug_use = $8, \
            last_oral_intake = $9, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(&self.past_medical_history)
        .bind(&self.past_surgical_history)
        .bind(&self.tetanus_status)
        .bind(&self.smoking_status)
        .bind(&self.alcohol_consumption)
        .bind(&self.recreational_drug_use)
        .bind(&self.last_oral_intake)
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
    pub past_medical_history: PatchValue<String>,
    #[serde(default)]
    pub past_surgical_history: PatchValue<String>,
    #[serde(default)]
    pub tetanus_status: PatchValue<String>,
    #[serde(default)]
    pub smoking_status: PatchValue<String>,
    #[serde(default)]
    pub alcohol_consumption: PatchValue<String>,
    #[serde(default)]
    pub recreational_drug_use: PatchValue<String>,
    #[serde(default)]
    pub last_oral_intake: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            past_medical_history: self.past_medical_history.apply(current.past_medical_history),
            past_surgical_history: self.past_surgical_history.apply(current.past_surgical_history),
            tetanus_status: self.tetanus_status.apply(current.tetanus_status),
            smoking_status: self.smoking_status.apply(current.smoking_status),
            alcohol_consumption: self.alcohol_consumption.apply(current.alcohol_consumption),
            recreational_drug_use: self.recreational_drug_use.apply(current.recreational_drug_use),
            last_oral_intake: self.last_oral_intake.apply(current.last_oral_intake),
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
        .prefix("api/casualty-card-form/casualty_card_medical_histories/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
