#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::blood_pressures::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub systolic_bp: Option<i32>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub systolic_bp_sd: Option<f64>,
    pub diastolic_bp: Option<i32>,
    pub on_bp_treatment: String,
    pub number_of_bp_medications: Option<i32>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO blood_pressures (assessment_id, systolic_bp, systolic_bp_sd, \
            diastolic_bp, on_bp_treatment, number_of_bp_medications) VALUES ($1, $2, $3, \
            $4, $5, $6) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.systolic_bp)
        .bind(self.systolic_bp_sd)
        .bind(self.diastolic_bp)
        .bind(&self.on_bp_treatment)
        .bind(self.number_of_bp_medications)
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
            "UPDATE blood_pressures SET assessment_id = $2, systolic_bp = $3, \
            systolic_bp_sd = $4, diastolic_bp = $5, on_bp_treatment = $6, \
            number_of_bp_medications = $7, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($8::timestamptz IS NULL OR updated_at = $8) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.systolic_bp)
        .bind(self.systolic_bp_sd)
        .bind(self.diastolic_bp)
        .bind(&self.on_bp_treatment)
        .bind(self.number_of_bp_medications)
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
    pub systolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub systolic_bp_sd: PatchNullable<f64>,
    #[serde(default)]
    pub diastolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub on_bp_treatment: PatchValue<String>,
    #[serde(default)]
    pub number_of_bp_medications: PatchNullable<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            systolic_bp: self.systolic_bp.apply(current.systolic_bp),
            systolic_bp_sd: self.systolic_bp_sd.apply(current.systolic_bp_sd),
            diastolic_bp: self.diastolic_bp.apply(current.diastolic_bp),
            on_bp_treatment: self.on_bp_treatment.apply(current.on_bp_treatment),
            number_of_bp_medications: self.number_of_bp_medications.apply(current.number_of_bp_medications),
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
        .prefix("api/heart-health-check/blood_pressures/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
