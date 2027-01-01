#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::chronic_kidney_disease_review_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub chronic_kidney_disease_review_id: Uuid,
    pub gfr_category: Option<String>,
    pub albuminuria_category: Option<String>,
    pub kdigo_risk_zone: Option<String>,
    pub review_status: String,
    pub blood_pressure_target_systolic: Option<i32>,
    pub blood_pressure_target_diastolic: Option<i32>,
    pub blood_pressure_at_target: Option<bool>,
    pub completeness_score: Option<i32>,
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
            "INSERT INTO chronic_kidney_disease_review_grades \
            (chronic_kidney_disease_review_id, gfr_category, albuminuria_category, \
            kdigo_risk_zone, review_status, blood_pressure_target_systolic, \
            blood_pressure_target_diastolic, blood_pressure_at_target, \
            completeness_score, graded_at, provisional, missing_items) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, COALESCE($11, FALSE), COALESCE($12, '[]')) \
            RETURNING *",
        )
        .bind(self.chronic_kidney_disease_review_id)
        .bind(&self.gfr_category)
        .bind(&self.albuminuria_category)
        .bind(&self.kdigo_risk_zone)
        .bind(&self.review_status)
        .bind(self.blood_pressure_target_systolic)
        .bind(self.blood_pressure_target_diastolic)
        .bind(self.blood_pressure_at_target)
        .bind(self.completeness_score)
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
            "UPDATE chronic_kidney_disease_review_grades SET \
            chronic_kidney_disease_review_id = $2, gfr_category = $3, \
            albuminuria_category = $4, kdigo_risk_zone = $5, review_status = $6, \
            blood_pressure_target_systolic = $7, blood_pressure_target_diastolic = $8, \
            blood_pressure_at_target = $9, completeness_score = $10, graded_at = $11, \
            provisional = COALESCE($12, provisional), missing_items = COALESCE($13, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($14::timestamptz IS NULL OR updated_at = $14) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.chronic_kidney_disease_review_id)
        .bind(&self.gfr_category)
        .bind(&self.albuminuria_category)
        .bind(&self.kdigo_risk_zone)
        .bind(&self.review_status)
        .bind(self.blood_pressure_target_systolic)
        .bind(self.blood_pressure_target_diastolic)
        .bind(self.blood_pressure_at_target)
        .bind(self.completeness_score)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub chronic_kidney_disease_review_id: PatchValue<Uuid>,
    #[serde(default)]
    pub gfr_category: PatchNullable<String>,
    #[serde(default)]
    pub albuminuria_category: PatchNullable<String>,
    #[serde(default)]
    pub kdigo_risk_zone: PatchNullable<String>,
    #[serde(default)]
    pub review_status: PatchValue<String>,
    #[serde(default)]
    pub blood_pressure_target_systolic: PatchNullable<i32>,
    #[serde(default)]
    pub blood_pressure_target_diastolic: PatchNullable<i32>,
    #[serde(default)]
    pub blood_pressure_at_target: PatchNullable<bool>,
    #[serde(default)]
    pub completeness_score: PatchNullable<i32>,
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
            chronic_kidney_disease_review_id: self.chronic_kidney_disease_review_id.apply(current.chronic_kidney_disease_review_id),
            gfr_category: self.gfr_category.apply(current.gfr_category),
            albuminuria_category: self.albuminuria_category.apply(current.albuminuria_category),
            kdigo_risk_zone: self.kdigo_risk_zone.apply(current.kdigo_risk_zone),
            review_status: self.review_status.apply(current.review_status),
            blood_pressure_target_systolic: self.blood_pressure_target_systolic.apply(current.blood_pressure_target_systolic),
            blood_pressure_target_diastolic: self.blood_pressure_target_diastolic.apply(current.blood_pressure_target_diastolic),
            blood_pressure_at_target: self.blood_pressure_at_target.apply(current.blood_pressure_at_target),
            completeness_score: self.completeness_score.apply(current.completeness_score),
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
        .prefix("api/chronic-kidney-disease-review/chronic_kidney_disease_review_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
