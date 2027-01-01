#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::child_pugh_score_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub child_pugh_score_id: Uuid,
    pub bilirubin_points: Option<i32>,
    pub albumin_points: Option<i32>,
    pub coagulation_points: Option<i32>,
    pub ascites_points: Option<i32>,
    pub encephalopathy_points: Option<i32>,
    pub total_score: Option<i32>,
    pub child_pugh_class: String,
    pub one_year_survival: String,
    pub two_year_survival: String,
    pub surgical_risk: String,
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
            "INSERT INTO child_pugh_score_grades (child_pugh_score_id, bilirubin_points, \
            albumin_points, coagulation_points, ascites_points, encephalopathy_points, \
            total_score, child_pugh_class, one_year_survival, two_year_survival, \
            surgical_risk, graded_at, provisional, missing_items) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, COALESCE($13, FALSE), COALESCE($14, \
            '[]')) RETURNING *",
        )
        .bind(self.child_pugh_score_id)
        .bind(self.bilirubin_points)
        .bind(self.albumin_points)
        .bind(self.coagulation_points)
        .bind(self.ascites_points)
        .bind(self.encephalopathy_points)
        .bind(self.total_score)
        .bind(&self.child_pugh_class)
        .bind(&self.one_year_survival)
        .bind(&self.two_year_survival)
        .bind(&self.surgical_risk)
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
            "UPDATE child_pugh_score_grades SET child_pugh_score_id = $2, \
            bilirubin_points = $3, albumin_points = $4, coagulation_points = $5, \
            ascites_points = $6, encephalopathy_points = $7, total_score = $8, \
            child_pugh_class = $9, one_year_survival = $10, two_year_survival = $11, \
            surgical_risk = $12, graded_at = $13, provisional = COALESCE($14, \
            provisional), missing_items = COALESCE($15, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(self.child_pugh_score_id)
        .bind(self.bilirubin_points)
        .bind(self.albumin_points)
        .bind(self.coagulation_points)
        .bind(self.ascites_points)
        .bind(self.encephalopathy_points)
        .bind(self.total_score)
        .bind(&self.child_pugh_class)
        .bind(&self.one_year_survival)
        .bind(&self.two_year_survival)
        .bind(&self.surgical_risk)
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
    pub child_pugh_score_id: PatchValue<Uuid>,
    #[serde(default)]
    pub bilirubin_points: PatchNullable<i32>,
    #[serde(default)]
    pub albumin_points: PatchNullable<i32>,
    #[serde(default)]
    pub coagulation_points: PatchNullable<i32>,
    #[serde(default)]
    pub ascites_points: PatchNullable<i32>,
    #[serde(default)]
    pub encephalopathy_points: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub child_pugh_class: PatchValue<String>,
    #[serde(default)]
    pub one_year_survival: PatchValue<String>,
    #[serde(default)]
    pub two_year_survival: PatchValue<String>,
    #[serde(default)]
    pub surgical_risk: PatchValue<String>,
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
            child_pugh_score_id: self.child_pugh_score_id.apply(current.child_pugh_score_id),
            bilirubin_points: self.bilirubin_points.apply(current.bilirubin_points),
            albumin_points: self.albumin_points.apply(current.albumin_points),
            coagulation_points: self.coagulation_points.apply(current.coagulation_points),
            ascites_points: self.ascites_points.apply(current.ascites_points),
            encephalopathy_points: self.encephalopathy_points.apply(current.encephalopathy_points),
            total_score: self.total_score.apply(current.total_score),
            child_pugh_class: self.child_pugh_class.apply(current.child_pugh_class),
            one_year_survival: self.one_year_survival.apply(current.one_year_survival),
            two_year_survival: self.two_year_survival.apply(current.two_year_survival),
            surgical_risk: self.surgical_risk.apply(current.surgical_risk),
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
        .prefix("api/child-pugh-score/child_pugh_score_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
