//! Eye prescription grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::eye_prescription_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Eye prescription id.
    pub eye_prescription_id: Uuid,
    /// Right eye sphere class.
    pub right_eye_sphere_class: String,
    /// Right eye cylinder class.
    pub right_eye_cylinder_class: String,
    /// Left eye sphere class.
    pub left_eye_sphere_class: String,
    /// Left eye cylinder class.
    pub left_eye_cylinder_class: String,
    /// Presbyopia class.
    pub presbyopia_class: String,
    /// Anisometropia diopters.
    #[validate(range(min = -999.99, max = 999.99))]
    pub anisometropia_diopters: Option<f64>,
    /// Anisometropia significant.
    pub anisometropia_significant: bool,
    /// Prism present.
    pub prism_present: bool,
    /// Computed complexity.
    pub computed_complexity: String,
    /// Final complexity.
    pub final_complexity: String,
    /// Override reason.
    pub override_reason: String,
    /// Follow up interval months.
    pub follow_up_interval_months: Option<i32>,
    /// Prescriber notes.
    #[validate(length(max = TEXT_MAX))]
    pub prescriber_notes: String,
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
            "INSERT INTO eye_prescription_grades (eye_prescription_id, \
            right_eye_sphere_class, right_eye_cylinder_class, left_eye_sphere_class, \
            left_eye_cylinder_class, presbyopia_class, anisometropia_diopters, \
            anisometropia_significant, prism_present, computed_complexity, \
            final_complexity, override_reason, follow_up_interval_months, \
            prescriber_notes, signed_at, graded_at, provisional, missing_items) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, \
            COALESCE($17, FALSE), COALESCE($18, '[]')) RETURNING *",
        )
        .bind(self.eye_prescription_id)
        .bind(&self.right_eye_sphere_class)
        .bind(&self.right_eye_cylinder_class)
        .bind(&self.left_eye_sphere_class)
        .bind(&self.left_eye_cylinder_class)
        .bind(&self.presbyopia_class)
        .bind(self.anisometropia_diopters)
        .bind(self.anisometropia_significant)
        .bind(self.prism_present)
        .bind(&self.computed_complexity)
        .bind(&self.final_complexity)
        .bind(&self.override_reason)
        .bind(self.follow_up_interval_months)
        .bind(&self.prescriber_notes)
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
            "UPDATE eye_prescription_grades SET eye_prescription_id = $2, \
            right_eye_sphere_class = $3, right_eye_cylinder_class = $4, \
            left_eye_sphere_class = $5, left_eye_cylinder_class = $6, presbyopia_class = \
            $7, anisometropia_diopters = $8, anisometropia_significant = $9, \
            prism_present = $10, computed_complexity = $11, final_complexity = $12, \
            override_reason = $13, follow_up_interval_months = $14, prescriber_notes = \
            $15, signed_at = $16, graded_at = $17, provisional = COALESCE($18, \
            provisional), missing_items = COALESCE($19, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) RETURNING *",
        )
        .bind(id)
        .bind(self.eye_prescription_id)
        .bind(&self.right_eye_sphere_class)
        .bind(&self.right_eye_cylinder_class)
        .bind(&self.left_eye_sphere_class)
        .bind(&self.left_eye_cylinder_class)
        .bind(&self.presbyopia_class)
        .bind(self.anisometropia_diopters)
        .bind(self.anisometropia_significant)
        .bind(self.prism_present)
        .bind(&self.computed_complexity)
        .bind(&self.final_complexity)
        .bind(&self.override_reason)
        .bind(self.follow_up_interval_months)
        .bind(&self.prescriber_notes)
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

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub eye_prescription_id: PatchValue<Uuid>,
    #[serde(default)]
    pub right_eye_sphere_class: PatchValue<String>,
    #[serde(default)]
    pub right_eye_cylinder_class: PatchValue<String>,
    #[serde(default)]
    pub left_eye_sphere_class: PatchValue<String>,
    #[serde(default)]
    pub left_eye_cylinder_class: PatchValue<String>,
    #[serde(default)]
    pub presbyopia_class: PatchValue<String>,
    #[serde(default)]
    pub anisometropia_diopters: PatchNullable<f64>,
    #[serde(default)]
    pub anisometropia_significant: PatchValue<bool>,
    #[serde(default)]
    pub prism_present: PatchValue<bool>,
    #[serde(default)]
    pub computed_complexity: PatchValue<String>,
    #[serde(default)]
    pub final_complexity: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub follow_up_interval_months: PatchNullable<i32>,
    #[serde(default)]
    pub prescriber_notes: PatchValue<String>,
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
            eye_prescription_id: self.eye_prescription_id.apply(current.eye_prescription_id),
            right_eye_sphere_class: self.right_eye_sphere_class.apply(current.right_eye_sphere_class),
            right_eye_cylinder_class: self.right_eye_cylinder_class.apply(current.right_eye_cylinder_class),
            left_eye_sphere_class: self.left_eye_sphere_class.apply(current.left_eye_sphere_class),
            left_eye_cylinder_class: self.left_eye_cylinder_class.apply(current.left_eye_cylinder_class),
            presbyopia_class: self.presbyopia_class.apply(current.presbyopia_class),
            anisometropia_diopters: self.anisometropia_diopters.apply(current.anisometropia_diopters),
            anisometropia_significant: self.anisometropia_significant.apply(current.anisometropia_significant),
            prism_present: self.prism_present.apply(current.prism_present),
            computed_complexity: self.computed_complexity.apply(current.computed_complexity),
            final_complexity: self.final_complexity.apply(current.final_complexity),
            override_reason: self.override_reason.apply(current.override_reason),
            follow_up_interval_months: self.follow_up_interval_months.apply(current.follow_up_interval_months),
            prescriber_notes: self.prescriber_notes.apply(current.prescriber_notes),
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
        .prefix("api/eye-prescription/eye_prescription_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
