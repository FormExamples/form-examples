#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::outpatient_outcome_clinicals::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub outpatient_outcome_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_complaint: String,
    #[validate(length(max = TEXT_MAX))]
    pub diagnosis: String,
    #[validate(length(max = TEXT_MAX))]
    pub treatment_delivered: String,
    pub outcome_classification: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO outpatient_outcome_clinicals (outpatient_outcome_id, \
            presenting_complaint, diagnosis, treatment_delivered, \
            outcome_classification) VALUES ($1, $2, $3, $4, $5) RETURNING *",
        )
        .bind(self.outpatient_outcome_id)
        .bind(&self.presenting_complaint)
        .bind(&self.diagnosis)
        .bind(&self.treatment_delivered)
        .bind(&self.outcome_classification)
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
            "UPDATE outpatient_outcome_clinicals SET outpatient_outcome_id = $2, \
            presenting_complaint = $3, diagnosis = $4, treatment_delivered = $5, \
            outcome_classification = $6, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL AND ($7::timestamptz IS NULL OR updated_at = $7) RETURNING *",
        )
        .bind(id)
        .bind(self.outpatient_outcome_id)
        .bind(&self.presenting_complaint)
        .bind(&self.diagnosis)
        .bind(&self.treatment_delivered)
        .bind(&self.outcome_classification)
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
    pub outpatient_outcome_id: PatchValue<Uuid>,
    #[serde(default)]
    pub presenting_complaint: PatchValue<String>,
    #[serde(default)]
    pub diagnosis: PatchValue<String>,
    #[serde(default)]
    pub treatment_delivered: PatchValue<String>,
    #[serde(default)]
    pub outcome_classification: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            outpatient_outcome_id: self.outpatient_outcome_id.apply(current.outpatient_outcome_id),
            presenting_complaint: self.presenting_complaint.apply(current.presenting_complaint),
            diagnosis: self.diagnosis.apply(current.diagnosis),
            treatment_delivered: self.treatment_delivered.apply(current.treatment_delivered),
            outcome_classification: self.outcome_classification.apply(current.outcome_classification),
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
        .prefix("api/outpatient-outcome/outpatient_outcome_clinicals/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
