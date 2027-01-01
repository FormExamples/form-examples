#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::contraindications_allergies::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub egg_allergy: String,
    pub gelatin_allergy: String,
    pub latex_allergy: String,
    pub neomycin_allergy: String,
    pub pregnant: String,
    pub pregnancy_weeks: String,
    pub severe_illness: String,
    pub previous_anaphylaxis: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaphylaxis_details: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO contraindications_allergies (assessment_id, egg_allergy, \
            gelatin_allergy, latex_allergy, neomycin_allergy, pregnant, pregnancy_weeks, \
            severe_illness, previous_anaphylaxis, anaphylaxis_details) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.egg_allergy)
        .bind(&self.gelatin_allergy)
        .bind(&self.latex_allergy)
        .bind(&self.neomycin_allergy)
        .bind(&self.pregnant)
        .bind(&self.pregnancy_weeks)
        .bind(&self.severe_illness)
        .bind(&self.previous_anaphylaxis)
        .bind(&self.anaphylaxis_details)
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
            "UPDATE contraindications_allergies SET assessment_id = $2, egg_allergy = $3, \
            gelatin_allergy = $4, latex_allergy = $5, neomycin_allergy = $6, pregnant = \
            $7, pregnancy_weeks = $8, severe_illness = $9, previous_anaphylaxis = $10, \
            anaphylaxis_details = $11, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.egg_allergy)
        .bind(&self.gelatin_allergy)
        .bind(&self.latex_allergy)
        .bind(&self.neomycin_allergy)
        .bind(&self.pregnant)
        .bind(&self.pregnancy_weeks)
        .bind(&self.severe_illness)
        .bind(&self.previous_anaphylaxis)
        .bind(&self.anaphylaxis_details)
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
    pub egg_allergy: PatchValue<String>,
    #[serde(default)]
    pub gelatin_allergy: PatchValue<String>,
    #[serde(default)]
    pub latex_allergy: PatchValue<String>,
    #[serde(default)]
    pub neomycin_allergy: PatchValue<String>,
    #[serde(default)]
    pub pregnant: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_weeks: PatchValue<String>,
    #[serde(default)]
    pub severe_illness: PatchValue<String>,
    #[serde(default)]
    pub previous_anaphylaxis: PatchValue<String>,
    #[serde(default)]
    pub anaphylaxis_details: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            egg_allergy: self.egg_allergy.apply(current.egg_allergy),
            gelatin_allergy: self.gelatin_allergy.apply(current.gelatin_allergy),
            latex_allergy: self.latex_allergy.apply(current.latex_allergy),
            neomycin_allergy: self.neomycin_allergy.apply(current.neomycin_allergy),
            pregnant: self.pregnant.apply(current.pregnant),
            pregnancy_weeks: self.pregnancy_weeks.apply(current.pregnancy_weeks),
            severe_illness: self.severe_illness.apply(current.severe_illness),
            previous_anaphylaxis: self.previous_anaphylaxis.apply(current.previous_anaphylaxis),
            anaphylaxis_details: self.anaphylaxis_details.apply(current.anaphylaxis_details),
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
        .prefix("api/vaccinations-assessment/contraindications_allergies/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
