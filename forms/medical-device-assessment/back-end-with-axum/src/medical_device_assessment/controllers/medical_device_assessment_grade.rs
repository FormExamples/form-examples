//! Medical device assessment grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_device_assessment_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Medical device assessment ID.
    pub medical_device_assessment_id: Uuid,
    /// Computed device class.
    pub computed_device_class: String,
    /// Final device class.
    pub final_device_class: String,
    /// Class suffix.
    pub class_suffix: String,
    /// Override reason.
    pub override_reason: String,
    /// Conformity route.
    pub conformity_route: String,
    /// Determining rule.
    pub determining_rule: String,
    /// Regulatory readiness.
    pub regulatory_readiness: String,
    /// Assessor notes.
    #[validate(length(max = TEXT_MAX))]
    pub assessor_notes: String,
    /// Signed at.
    pub signed_at: Option<DateTimeWithTimeZone>,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Provisional.
    #[serde(default)]
    pub provisional: Option<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medical_device_assessment_grades (medical_device_assessment_id, \
            computed_device_class, final_device_class, class_suffix, override_reason, \
            conformity_route, determining_rule, regulatory_readiness, assessor_notes, \
            signed_at, graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, COALESCE($12, FALSE), COALESCE($13, '[]')) \
            RETURNING *",
        )
        .bind(self.medical_device_assessment_id)
        .bind(&self.computed_device_class)
        .bind(&self.final_device_class)
        .bind(&self.class_suffix)
        .bind(&self.override_reason)
        .bind(&self.conformity_route)
        .bind(&self.determining_rule)
        .bind(&self.regulatory_readiness)
        .bind(&self.assessor_notes)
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
            "UPDATE medical_device_assessment_grades SET medical_device_assessment_id = \
            $2, computed_device_class = $3, final_device_class = $4, class_suffix = $5, \
            override_reason = $6, conformity_route = $7, determining_rule = $8, \
            regulatory_readiness = $9, assessor_notes = $10, signed_at = $11, graded_at \
            = $12, provisional = COALESCE($13, provisional), missing_items = \
            COALESCE($14, missing_items), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.medical_device_assessment_id)
        .bind(&self.computed_device_class)
        .bind(&self.final_device_class)
        .bind(&self.class_suffix)
        .bind(&self.override_reason)
        .bind(&self.conformity_route)
        .bind(&self.determining_rule)
        .bind(&self.regulatory_readiness)
        .bind(&self.assessor_notes)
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

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

/// Patch params.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    /// Medical device assessment ID.
    #[serde(default)]
    pub medical_device_assessment_id: PatchValue<Uuid>,
    /// Computed device class.
    #[serde(default)]
    pub computed_device_class: PatchValue<String>,
    /// Final device class.
    #[serde(default)]
    pub final_device_class: PatchValue<String>,
    /// Class suffix.
    #[serde(default)]
    pub class_suffix: PatchValue<String>,
    /// Override reason.
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    /// Conformity route.
    #[serde(default)]
    pub conformity_route: PatchValue<String>,
    /// Determining rule.
    #[serde(default)]
    pub determining_rule: PatchValue<String>,
    /// Regulatory readiness.
    #[serde(default)]
    pub regulatory_readiness: PatchValue<String>,
    /// Assessor notes.
    #[serde(default)]
    pub assessor_notes: PatchValue<String>,
    /// Signed at.
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
    /// Graded at.
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    /// Provisional.
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            medical_device_assessment_id: self.medical_device_assessment_id.apply(current.medical_device_assessment_id),
            computed_device_class: self.computed_device_class.apply(current.computed_device_class),
            final_device_class: self.final_device_class.apply(current.final_device_class),
            class_suffix: self.class_suffix.apply(current.class_suffix),
            override_reason: self.override_reason.apply(current.override_reason),
            conformity_route: self.conformity_route.apply(current.conformity_route),
            determining_rule: self.determining_rule.apply(current.determining_rule),
            regulatory_readiness: self.regulatory_readiness.apply(current.regulatory_readiness),
            assessor_notes: self.assessor_notes.apply(current.assessor_notes),
            signed_at: self.signed_at.apply(current.signed_at),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
        }
    }
}

/// Merge patch.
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

/// Update.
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

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/medical-device-assessment/medical_device_assessment_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
