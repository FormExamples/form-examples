#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::chronic_obstructive_pulmonary_disease_review_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub chronic_obstructive_pulmonary_disease_review_id: Uuid,
    pub gold_airflow_grade: String,
    pub symptom_burden: String,
    pub exacerbation_risk: String,
    pub abe_group: Option<String>,
    pub review_status: String,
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
            "INSERT INTO chronic_obstructive_pulmonary_disease_review_grades \
            (chronic_obstructive_pulmonary_disease_review_id, gold_airflow_grade, \
            symptom_burden, exacerbation_risk, abe_group, review_status, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, COALESCE($8, \
            FALSE), COALESCE($9, '[]')) RETURNING *",
        )
        .bind(self.chronic_obstructive_pulmonary_disease_review_id)
        .bind(&self.gold_airflow_grade)
        .bind(&self.symptom_burden)
        .bind(&self.exacerbation_risk)
        .bind(&self.abe_group)
        .bind(&self.review_status)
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
            "UPDATE chronic_obstructive_pulmonary_disease_review_grades SET \
            chronic_obstructive_pulmonary_disease_review_id = $2, gold_airflow_grade = \
            $3, symptom_burden = $4, exacerbation_risk = $5, abe_group = $6, \
            review_status = $7, graded_at = $8, provisional = COALESCE($9, provisional), \
            missing_items = COALESCE($10, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.chronic_obstructive_pulmonary_disease_review_id)
        .bind(&self.gold_airflow_grade)
        .bind(&self.symptom_burden)
        .bind(&self.exacerbation_risk)
        .bind(&self.abe_group)
        .bind(&self.review_status)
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
    pub chronic_obstructive_pulmonary_disease_review_id: PatchValue<Uuid>,
    #[serde(default)]
    pub gold_airflow_grade: PatchValue<String>,
    #[serde(default)]
    pub symptom_burden: PatchValue<String>,
    #[serde(default)]
    pub exacerbation_risk: PatchValue<String>,
    #[serde(default)]
    pub abe_group: PatchNullable<String>,
    #[serde(default)]
    pub review_status: PatchValue<String>,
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
            chronic_obstructive_pulmonary_disease_review_id: self.chronic_obstructive_pulmonary_disease_review_id.apply(current.chronic_obstructive_pulmonary_disease_review_id),
            gold_airflow_grade: self.gold_airflow_grade.apply(current.gold_airflow_grade),
            symptom_burden: self.symptom_burden.apply(current.symptom_burden),
            exacerbation_risk: self.exacerbation_risk.apply(current.exacerbation_risk),
            abe_group: self.abe_group.apply(current.abe_group),
            review_status: self.review_status.apply(current.review_status),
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
        .prefix("api/chronic-obstructive-pulmonary-disease-review/chronic_obstructive_pulmonary_disease_review_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
