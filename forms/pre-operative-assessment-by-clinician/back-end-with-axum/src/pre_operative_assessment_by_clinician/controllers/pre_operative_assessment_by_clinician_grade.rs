#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pre_operative_assessment_by_clinician_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub pre_operative_assessment_by_clinician_id: Uuid,
    pub computed_asa_grade: String,
    pub final_asa_grade: String,
    pub asa_emergency_suffix: String,
    pub override_reason: String,
    pub mallampati_class: String,
    pub rcri_score: Option<i32>,
    pub stopbang_score: Option<i32>,
    pub frailty_scale: Option<i32>,
    pub fried_phenotype_score: Option<i32>,
    pub fried_frailty_category: String,
    pub composite_risk: String,
    pub recommendation: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_notes: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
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
            "INSERT INTO pre_operative_assessment_by_clinician_grades \
            (pre_operative_assessment_by_clinician_id, computed_asa_grade, \
            final_asa_grade, asa_emergency_suffix, override_reason, mallampati_class, \
            rcri_score, stopbang_score, frailty_scale, fried_phenotype_score, \
            fried_frailty_category, composite_risk, recommendation, clinician_notes, \
            signed_at, graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, COALESCE($17, FALSE), \
            COALESCE($18, '[]')) RETURNING *",
        )
        .bind(self.pre_operative_assessment_by_clinician_id)
        .bind(&self.computed_asa_grade)
        .bind(&self.final_asa_grade)
        .bind(&self.asa_emergency_suffix)
        .bind(&self.override_reason)
        .bind(&self.mallampati_class)
        .bind(self.rcri_score)
        .bind(self.stopbang_score)
        .bind(self.frailty_scale)
        .bind(self.fried_phenotype_score)
        .bind(&self.fried_frailty_category)
        .bind(&self.composite_risk)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
        .bind(self.signed_at)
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
            "UPDATE pre_operative_assessment_by_clinician_grades SET \
            pre_operative_assessment_by_clinician_id = $2, computed_asa_grade = $3, \
            final_asa_grade = $4, asa_emergency_suffix = $5, override_reason = $6, \
            mallampati_class = $7, rcri_score = $8, stopbang_score = $9, frailty_scale = \
            $10, fried_phenotype_score = $11, fried_frailty_category = $12, \
            composite_risk = $13, recommendation = $14, clinician_notes = $15, signed_at \
            = $16, graded_at = $17, provisional = COALESCE($18, provisional), \
            missing_items = COALESCE($19, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) RETURNING *",
        )
        .bind(id)
        .bind(self.pre_operative_assessment_by_clinician_id)
        .bind(&self.computed_asa_grade)
        .bind(&self.final_asa_grade)
        .bind(&self.asa_emergency_suffix)
        .bind(&self.override_reason)
        .bind(&self.mallampati_class)
        .bind(self.rcri_score)
        .bind(self.stopbang_score)
        .bind(self.frailty_scale)
        .bind(self.fried_phenotype_score)
        .bind(&self.fried_frailty_category)
        .bind(&self.composite_risk)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
        .bind(self.signed_at)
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
    pub pre_operative_assessment_by_clinician_id: PatchValue<Uuid>,
    #[serde(default)]
    pub computed_asa_grade: PatchValue<String>,
    #[serde(default)]
    pub final_asa_grade: PatchValue<String>,
    #[serde(default)]
    pub asa_emergency_suffix: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub mallampati_class: PatchValue<String>,
    #[serde(default)]
    pub rcri_score: PatchNullable<i32>,
    #[serde(default)]
    pub stopbang_score: PatchNullable<i32>,
    #[serde(default)]
    pub frailty_scale: PatchNullable<i32>,
    #[serde(default)]
    pub fried_phenotype_score: PatchNullable<i32>,
    #[serde(default)]
    pub fried_frailty_category: PatchValue<String>,
    #[serde(default)]
    pub composite_risk: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub clinician_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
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
            pre_operative_assessment_by_clinician_id: self.pre_operative_assessment_by_clinician_id.apply(current.pre_operative_assessment_by_clinician_id),
            computed_asa_grade: self.computed_asa_grade.apply(current.computed_asa_grade),
            final_asa_grade: self.final_asa_grade.apply(current.final_asa_grade),
            asa_emergency_suffix: self.asa_emergency_suffix.apply(current.asa_emergency_suffix),
            override_reason: self.override_reason.apply(current.override_reason),
            mallampati_class: self.mallampati_class.apply(current.mallampati_class),
            rcri_score: self.rcri_score.apply(current.rcri_score),
            stopbang_score: self.stopbang_score.apply(current.stopbang_score),
            frailty_scale: self.frailty_scale.apply(current.frailty_scale),
            fried_phenotype_score: self.fried_phenotype_score.apply(current.fried_phenotype_score),
            fried_frailty_category: self.fried_frailty_category.apply(current.fried_frailty_category),
            composite_risk: self.composite_risk.apply(current.composite_risk),
            recommendation: self.recommendation.apply(current.recommendation),
            clinician_notes: self.clinician_notes.apply(current.clinician_notes),
            signed_at: self.signed_at.apply(current.signed_at),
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
        .prefix("api/pre-operative-assessment-by-clinician/pre_operative_assessment_by_clinician_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
