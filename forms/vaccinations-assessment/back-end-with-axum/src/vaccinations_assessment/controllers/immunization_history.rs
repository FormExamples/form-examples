#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::immunization_histories::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub has_vaccination_record: String,
    pub record_source: String,
    #[validate(custom(function = "plausible_date"))]
    pub last_review_date: Option<Date>,
    pub previous_adverse_reactions: String,
    #[validate(length(max = TEXT_MAX))]
    pub adverse_reaction_details: String,
    pub immunocompromised: String,
    #[validate(length(max = TEXT_MAX))]
    pub immunocompromised_details: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO immunization_histories (assessment_id, has_vaccination_record, \
            record_source, last_review_date, previous_adverse_reactions, \
            adverse_reaction_details, immunocompromised, immunocompromised_details) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.has_vaccination_record)
        .bind(&self.record_source)
        .bind(self.last_review_date)
        .bind(&self.previous_adverse_reactions)
        .bind(&self.adverse_reaction_details)
        .bind(&self.immunocompromised)
        .bind(&self.immunocompromised_details)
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
            "UPDATE immunization_histories SET assessment_id = $2, has_vaccination_record \
            = $3, record_source = $4, last_review_date = $5, previous_adverse_reactions \
            = $6, adverse_reaction_details = $7, immunocompromised = $8, \
            immunocompromised_details = $9, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.has_vaccination_record)
        .bind(&self.record_source)
        .bind(self.last_review_date)
        .bind(&self.previous_adverse_reactions)
        .bind(&self.adverse_reaction_details)
        .bind(&self.immunocompromised)
        .bind(&self.immunocompromised_details)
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
    pub has_vaccination_record: PatchValue<String>,
    #[serde(default)]
    pub record_source: PatchValue<String>,
    #[serde(default)]
    pub last_review_date: PatchNullable<Date>,
    #[serde(default)]
    pub previous_adverse_reactions: PatchValue<String>,
    #[serde(default)]
    pub adverse_reaction_details: PatchValue<String>,
    #[serde(default)]
    pub immunocompromised: PatchValue<String>,
    #[serde(default)]
    pub immunocompromised_details: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            has_vaccination_record: self.has_vaccination_record.apply(current.has_vaccination_record),
            record_source: self.record_source.apply(current.record_source),
            last_review_date: self.last_review_date.apply(current.last_review_date),
            previous_adverse_reactions: self.previous_adverse_reactions.apply(current.previous_adverse_reactions),
            adverse_reaction_details: self.adverse_reaction_details.apply(current.adverse_reaction_details),
            immunocompromised: self.immunocompromised.apply(current.immunocompromised),
            immunocompromised_details: self.immunocompromised_details.apply(current.immunocompromised_details),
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
        .prefix("api/vaccinations-assessment/immunization_histories/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
