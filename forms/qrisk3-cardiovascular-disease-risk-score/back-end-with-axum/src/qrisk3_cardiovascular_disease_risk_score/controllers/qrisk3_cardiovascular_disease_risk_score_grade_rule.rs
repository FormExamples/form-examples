#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use axum::Extension;

use crate::models::qrisk3_cardiovascular_disease_risk_score_grade_rules::Model;
use crate::support::auth::{AuthPrincipal, forbidden, principal_from_ext};
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub rule_id: String,
    pub component: String,
    #[validate(range(min = -999999.999999, max = 999999.999999))]
    pub contribution: Option<f64>,
    pub category: String,
    pub description: String,
    pub qrisk3_cardiovascular_disease_risk_score_grade_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO qrisk3_cardiovascular_disease_risk_score_grade_rules (rule_id, \
            component, contribution, category, description, \
            qrisk3_cardiovascular_disease_risk_score_grade_id) VALUES ($1, $2, $3, $4, $5, \
            $6) RETURNING *",
        )
        .bind(&self.rule_id)
        .bind(&self.component)
        .bind(self.contribution)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.qrisk3_cardiovascular_disease_risk_score_grade_id)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE qrisk3_cardiovascular_disease_risk_score_grade_rules SET rule_id = \
            $2, component = $3, contribution = $4, category = $5, description = $6, \
            qrisk3_cardiovascular_disease_risk_score_grade_id = $7, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(&self.rule_id)
        .bind(&self.component)
        .bind(self.contribution)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.qrisk3_cardiovascular_disease_risk_score_grade_id)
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
    principal: Option<Extension<AuthPrincipal>>,
) -> Result<Response> {
    if !principal_from_ext(principal).can_write() {
        return Err(forbidden("Not authorized to list grade rule records"));
    }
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
    pub rule_id: PatchValue<String>,
    #[serde(default)]
    pub component: PatchValue<String>,
    #[serde(default)]
    pub contribution: PatchNullable<f64>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
    #[serde(default)]
    pub qrisk3_cardiovascular_disease_risk_score_grade_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            rule_id: self.rule_id.apply(current.rule_id),
            component: self.component.apply(current.component),
            contribution: self.contribution.apply(current.contribution),
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
            qrisk3_cardiovascular_disease_risk_score_grade_id: self
                .qrisk3_cardiovascular_disease_risk_score_grade_id
                .apply(current.qrisk3_cardiovascular_disease_risk_score_grade_id),
        }
    }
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
pub async fn merge_patch(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(patch): Json<PatchParams>,
) -> Result<Response> {
    let existing = load_item(&ctx, id).await?;
    let merged = patch.apply_to(existing);
    merged.validate().map_err(|e| unprocessable(&e))?;
    let item = merged.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

#[debug_handler]
pub async fn get_one(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    principal: Option<Extension<AuthPrincipal>>,
) -> Result<Response> {
    if !principal_from_ext(principal).can_write() {
        return Err(forbidden("Not authorized to access grade rule records"));
    }
    format::json(load_item(&ctx, id).await?)
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_score_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
