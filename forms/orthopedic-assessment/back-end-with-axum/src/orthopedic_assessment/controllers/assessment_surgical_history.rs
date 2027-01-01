//! Assessment surgical history module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_surgical_histories::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Has previous surgery.
    pub has_previous_surgery: String,
    /// Surgery considered.
    pub surgery_considered: String,
    /// Surgery considered details.
    #[validate(length(max = TEXT_MAX))]
    pub surgery_considered_details: String,
    /// Patient preference.
    pub patient_preference: String,
    /// Comorbidities affecting surgery.
    #[validate(length(max = TEXT_MAX))]
    pub comorbidities_affecting_surgery: String,
    /// Anaesthetic risk.
    pub anaesthetic_risk: String,
    /// Anticoagulant use.
    pub anticoagulant_use: String,
    /// Anticoagulant details.
    #[validate(length(max = TEXT_MAX))]
    pub anticoagulant_details: String,
    /// Surgical history notes.
    #[validate(length(max = TEXT_MAX))]
    pub surgical_history_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_surgical_histories (assessment_id, \
            has_previous_surgery, surgery_considered, surgery_considered_details, \
            patient_preference, comorbidities_affecting_surgery, anaesthetic_risk, \
            anticoagulant_use, anticoagulant_details, surgical_history_notes) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.has_previous_surgery)
        .bind(&self.surgery_considered)
        .bind(&self.surgery_considered_details)
        .bind(&self.patient_preference)
        .bind(&self.comorbidities_affecting_surgery)
        .bind(&self.anaesthetic_risk)
        .bind(&self.anticoagulant_use)
        .bind(&self.anticoagulant_details)
        .bind(&self.surgical_history_notes)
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
            "UPDATE assessment_surgical_histories SET assessment_id = $2, \
            has_previous_surgery = $3, surgery_considered = $4, \
            surgery_considered_details = $5, patient_preference = $6, \
            comorbidities_affecting_surgery = $7, anaesthetic_risk = $8, \
            anticoagulant_use = $9, anticoagulant_details = $10, surgical_history_notes \
            = $11, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.has_previous_surgery)
        .bind(&self.surgery_considered)
        .bind(&self.surgery_considered_details)
        .bind(&self.patient_preference)
        .bind(&self.comorbidities_affecting_surgery)
        .bind(&self.anaesthetic_risk)
        .bind(&self.anticoagulant_use)
        .bind(&self.anticoagulant_details)
        .bind(&self.surgical_history_notes)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub has_previous_surgery: PatchValue<String>,
    #[serde(default)]
    pub surgery_considered: PatchValue<String>,
    #[serde(default)]
    pub surgery_considered_details: PatchValue<String>,
    #[serde(default)]
    pub patient_preference: PatchValue<String>,
    #[serde(default)]
    pub comorbidities_affecting_surgery: PatchValue<String>,
    #[serde(default)]
    pub anaesthetic_risk: PatchValue<String>,
    #[serde(default)]
    pub anticoagulant_use: PatchValue<String>,
    #[serde(default)]
    pub anticoagulant_details: PatchValue<String>,
    #[serde(default)]
    pub surgical_history_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            has_previous_surgery: self.has_previous_surgery.apply(current.has_previous_surgery),
            surgery_considered: self.surgery_considered.apply(current.surgery_considered),
            surgery_considered_details: self.surgery_considered_details.apply(current.surgery_considered_details),
            patient_preference: self.patient_preference.apply(current.patient_preference),
            comorbidities_affecting_surgery: self.comorbidities_affecting_surgery.apply(current.comorbidities_affecting_surgery),
            anaesthetic_risk: self.anaesthetic_risk.apply(current.anaesthetic_risk),
            anticoagulant_use: self.anticoagulant_use.apply(current.anticoagulant_use),
            anticoagulant_details: self.anticoagulant_details.apply(current.anticoagulant_details),
            surgical_history_notes: self.surgical_history_notes.apply(current.surgical_history_notes),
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
        .prefix("api/orthopedic-assessment/assessment_surgical_histories/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
