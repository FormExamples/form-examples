#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub normalized_score: f64,
    pub satisfaction_category: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub domain_access_score: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub domain_communication_score: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub domain_clinical_care_score: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub domain_staff_score: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub domain_environment_score: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub domain_discharge_score: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub domain_overall_score: Option<f64>,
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
            "INSERT INTO grades (assessment_id, normalized_score, satisfaction_category, \
            domain_access_score, domain_communication_score, domain_clinical_care_score, \
            domain_staff_score, domain_environment_score, domain_discharge_score, \
            domain_overall_score, graded_at, provisional, missing_items) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, COALESCE($12, FALSE), COALESCE($13, \
            '[]')) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.normalized_score)
        .bind(&self.satisfaction_category)
        .bind(self.domain_access_score)
        .bind(self.domain_communication_score)
        .bind(self.domain_clinical_care_score)
        .bind(self.domain_staff_score)
        .bind(self.domain_environment_score)
        .bind(self.domain_discharge_score)
        .bind(self.domain_overall_score)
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
            "UPDATE grades SET assessment_id = $2, normalized_score = $3, \
            satisfaction_category = $4, domain_access_score = $5, \
            domain_communication_score = $6, domain_clinical_care_score = $7, \
            domain_staff_score = $8, domain_environment_score = $9, \
            domain_discharge_score = $10, domain_overall_score = $11, graded_at = $12, \
            provisional = COALESCE($13, provisional), missing_items = COALESCE($14, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.normalized_score)
        .bind(&self.satisfaction_category)
        .bind(self.domain_access_score)
        .bind(self.domain_communication_score)
        .bind(self.domain_clinical_care_score)
        .bind(self.domain_staff_score)
        .bind(self.domain_environment_score)
        .bind(self.domain_discharge_score)
        .bind(self.domain_overall_score)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub normalized_score: PatchValue<f64>,
    #[serde(default)]
    pub satisfaction_category: PatchValue<String>,
    #[serde(default)]
    pub domain_access_score: PatchNullable<f64>,
    #[serde(default)]
    pub domain_communication_score: PatchNullable<f64>,
    #[serde(default)]
    pub domain_clinical_care_score: PatchNullable<f64>,
    #[serde(default)]
    pub domain_staff_score: PatchNullable<f64>,
    #[serde(default)]
    pub domain_environment_score: PatchNullable<f64>,
    #[serde(default)]
    pub domain_discharge_score: PatchNullable<f64>,
    #[serde(default)]
    pub domain_overall_score: PatchNullable<f64>,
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
            assessment_id: self.assessment_id.apply(current.assessment_id),
            normalized_score: self.normalized_score.apply(current.normalized_score),
            satisfaction_category: self.satisfaction_category.apply(current.satisfaction_category),
            domain_access_score: self.domain_access_score.apply(current.domain_access_score),
            domain_communication_score: self.domain_communication_score.apply(current.domain_communication_score),
            domain_clinical_care_score: self.domain_clinical_care_score.apply(current.domain_clinical_care_score),
            domain_staff_score: self.domain_staff_score.apply(current.domain_staff_score),
            domain_environment_score: self.domain_environment_score.apply(current.domain_environment_score),
            domain_discharge_score: self.domain_discharge_score.apply(current.domain_discharge_score),
            domain_overall_score: self.domain_overall_score.apply(current.domain_overall_score),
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
        .prefix("api/patient-satisfaction-survey/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
