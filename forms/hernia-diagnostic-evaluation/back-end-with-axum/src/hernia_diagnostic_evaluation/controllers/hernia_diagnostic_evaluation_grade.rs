#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hernia_diagnostic_evaluation_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub hernia_diagnostic_evaluation_id: Uuid,
    pub hernia_type: String,
    pub hernia_subtype: String,
    pub ehs_classification: String,
    pub ehs_size_grade: String,
    pub reducibility_status: String,
    pub computed_urgency: String,
    pub final_urgency: String,
    pub override_reason: String,
    pub recommendation: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_notes: String,
    pub signed_by_name: String,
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
            "INSERT INTO hernia_diagnostic_evaluation_grades \
            (hernia_diagnostic_evaluation_id, hernia_type, hernia_subtype, \
            ehs_classification, ehs_size_grade, reducibility_status, computed_urgency, \
            final_urgency, override_reason, recommendation, clinician_notes, \
            signed_by_name, signed_at, graded_at, provisional, missing_items) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, COALESCE($15, \
            FALSE), COALESCE($16, '[]')) RETURNING *",
        )
        .bind(self.hernia_diagnostic_evaluation_id)
        .bind(&self.hernia_type)
        .bind(&self.hernia_subtype)
        .bind(&self.ehs_classification)
        .bind(&self.ehs_size_grade)
        .bind(&self.reducibility_status)
        .bind(&self.computed_urgency)
        .bind(&self.final_urgency)
        .bind(&self.override_reason)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
        .bind(&self.signed_by_name)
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
            "UPDATE hernia_diagnostic_evaluation_grades SET \
            hernia_diagnostic_evaluation_id = $2, hernia_type = $3, hernia_subtype = $4, \
            ehs_classification = $5, ehs_size_grade = $6, reducibility_status = $7, \
            computed_urgency = $8, final_urgency = $9, override_reason = $10, \
            recommendation = $11, clinician_notes = $12, signed_by_name = $13, signed_at \
            = $14, graded_at = $15, provisional = COALESCE($16, provisional), \
            missing_items = COALESCE($17, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.hernia_diagnostic_evaluation_id)
        .bind(&self.hernia_type)
        .bind(&self.hernia_subtype)
        .bind(&self.ehs_classification)
        .bind(&self.ehs_size_grade)
        .bind(&self.reducibility_status)
        .bind(&self.computed_urgency)
        .bind(&self.final_urgency)
        .bind(&self.override_reason)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
        .bind(&self.signed_by_name)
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
    pub hernia_diagnostic_evaluation_id: PatchValue<Uuid>,
    #[serde(default)]
    pub hernia_type: PatchValue<String>,
    #[serde(default)]
    pub hernia_subtype: PatchValue<String>,
    #[serde(default)]
    pub ehs_classification: PatchValue<String>,
    #[serde(default)]
    pub ehs_size_grade: PatchValue<String>,
    #[serde(default)]
    pub reducibility_status: PatchValue<String>,
    #[serde(default)]
    pub computed_urgency: PatchValue<String>,
    #[serde(default)]
    pub final_urgency: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub clinician_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_by_name: PatchValue<String>,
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
            hernia_diagnostic_evaluation_id: self.hernia_diagnostic_evaluation_id.apply(current.hernia_diagnostic_evaluation_id),
            hernia_type: self.hernia_type.apply(current.hernia_type),
            hernia_subtype: self.hernia_subtype.apply(current.hernia_subtype),
            ehs_classification: self.ehs_classification.apply(current.ehs_classification),
            ehs_size_grade: self.ehs_size_grade.apply(current.ehs_size_grade),
            reducibility_status: self.reducibility_status.apply(current.reducibility_status),
            computed_urgency: self.computed_urgency.apply(current.computed_urgency),
            final_urgency: self.final_urgency.apply(current.final_urgency),
            override_reason: self.override_reason.apply(current.override_reason),
            recommendation: self.recommendation.apply(current.recommendation),
            clinician_notes: self.clinician_notes.apply(current.clinician_notes),
            signed_by_name: self.signed_by_name.apply(current.signed_by_name),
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
        .prefix("api/hernia-diagnostic-evaluation/hernia_diagnostic_evaluation_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
