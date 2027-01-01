#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use axum::Extension;

use crate::models::qrisk3_cardiovascular_disease_risk_score_grades::Model;
use crate::support::auth::{AuthPrincipal, forbidden, principal_from_ext};
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    #[validate(range(min = -999.9, max = 999.9))]
    pub ten_year_risk_percent: Option<f64>,
    pub risk_band: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub heart_age: Option<f64>,
    #[validate(range(min = -999999.999999, max = 999999.999999))]
    pub linear_predictor: Option<f64>,
    pub graded_at: DateTimeWithTimeZone,
    pub qrisk3_cardiovascular_disease_risk_score_id: Uuid,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO qrisk3_cardiovascular_disease_risk_score_grades \
            (ten_year_risk_percent, risk_band, heart_age, linear_predictor, graded_at, \
            qrisk3_cardiovascular_disease_risk_score_id, provisional, missing_items) \
            VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, FALSE), COALESCE($8, '[]')) \
            RETURNING *",
        )
        .bind(self.ten_year_risk_percent)
        .bind(&self.risk_band)
        .bind(self.heart_age)
        .bind(self.linear_predictor)
        .bind(self.graded_at)
        .bind(self.qrisk3_cardiovascular_disease_risk_score_id)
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
            "UPDATE qrisk3_cardiovascular_disease_risk_score_grades SET \
            ten_year_risk_percent = $2, risk_band = $3, heart_age = $4, linear_predictor \
            = $5, graded_at = $6, qrisk3_cardiovascular_disease_risk_score_id = $7, \
            provisional = COALESCE($8, provisional), missing_items = COALESCE($9, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.ten_year_risk_percent)
        .bind(&self.risk_band)
        .bind(self.heart_age)
        .bind(self.linear_predictor)
        .bind(self.graded_at)
        .bind(self.qrisk3_cardiovascular_disease_risk_score_id)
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
    principal: Option<Extension<AuthPrincipal>>,
) -> Result<Response> {
    if !principal_from_ext(principal).can_write() {
        return Err(forbidden("Not authorized to list grade records"));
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
    pub ten_year_risk_percent: PatchNullable<f64>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub heart_age: PatchNullable<f64>,
    #[serde(default)]
    pub linear_predictor: PatchNullable<f64>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub qrisk3_cardiovascular_disease_risk_score_id: PatchValue<Uuid>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            ten_year_risk_percent: self
                .ten_year_risk_percent
                .apply(current.ten_year_risk_percent),
            risk_band: self.risk_band.apply(current.risk_band),
            heart_age: self.heart_age.apply(current.heart_age),
            linear_predictor: self.linear_predictor.apply(current.linear_predictor),
            graded_at: self.graded_at.apply(current.graded_at),
            qrisk3_cardiovascular_disease_risk_score_id: self
                .qrisk3_cardiovascular_disease_risk_score_id
                .apply(current.qrisk3_cardiovascular_disease_risk_score_id),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
    format::json(item)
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
        return Err(forbidden("Not authorized to access grade records"));
    }
    format::json(load_item(&ctx, id).await?)
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_score_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
