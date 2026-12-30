#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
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
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE grades SET assessment_id = $2, normalized_score = $3, \
            satisfaction_category = $4, domain_access_score = $5, \
            domain_communication_score = $6, domain_clinical_care_score = $7, \
            domain_staff_score = $8, domain_environment_score = $9, \
            domain_discharge_score = $10, domain_overall_score = $11, graded_at = $12, \
            provisional = COALESCE($13, provisional), missing_items = COALESCE($14, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL \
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

#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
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
        .add("{id}", patch(update))
}
