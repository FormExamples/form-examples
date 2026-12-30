#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::duke_ie_criterias::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub pathologic_criteria: String,
    pub major_microbiology: String,
    pub major_imaging_or_surgical: String,
    pub minor_predisposition: String,
    pub minor_fever: String,
    pub minor_vascular: String,
    pub minor_immunologic: String,
    pub minor_microbiology: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO duke_ie_criterias (status, patient_identifier, assessed_at, care_setting, pathologic_criteria, major_microbiology, major_imaging_or_surgical, minor_predisposition, minor_fever, minor_vascular, minor_immunologic, minor_microbiology, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.pathologic_criteria)
        .bind(&self.major_microbiology)
        .bind(&self.major_imaging_or_surgical)
        .bind(&self.minor_predisposition)
        .bind(&self.minor_fever)
        .bind(&self.minor_vascular)
        .bind(&self.minor_immunologic)
        .bind(&self.minor_microbiology)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .fetch_one(db)
        .await
    }

    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE duke_ie_criterias SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, pathologic_criteria = $6, major_microbiology = $7, major_imaging_or_surgical = $8, minor_predisposition = $9, minor_fever = $10, minor_vascular = $11, minor_immunologic = $12, minor_microbiology = $13, clinical_notes = $14, patient_id = $15, clinician_id = $16, updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.pathologic_criteria)
        .bind(&self.major_microbiology)
        .bind(&self.major_imaging_or_surgical)
        .bind(&self.minor_predisposition)
        .bind(&self.minor_fever)
        .bind(&self.minor_vascular)
        .bind(&self.minor_immunologic)
        .bind(&self.minor_microbiology)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub pathologic_criteria: PatchValue<String>,
    #[serde(default)]
    pub major_microbiology: PatchValue<String>,
    #[serde(default)]
    pub major_imaging_or_surgical: PatchValue<String>,
    #[serde(default)]
    pub minor_predisposition: PatchValue<String>,
    #[serde(default)]
    pub minor_fever: PatchValue<String>,
    #[serde(default)]
    pub minor_vascular: PatchValue<String>,
    #[serde(default)]
    pub minor_immunologic: PatchValue<String>,
    #[serde(default)]
    pub minor_microbiology: PatchValue<String>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            pathologic_criteria: self.pathologic_criteria.apply(current.pathologic_criteria),
            major_microbiology: self.major_microbiology.apply(current.major_microbiology),
            major_imaging_or_surgical: self.major_imaging_or_surgical.apply(current.major_imaging_or_surgical),
            minor_predisposition: self.minor_predisposition.apply(current.minor_predisposition),
            minor_fever: self.minor_fever.apply(current.minor_fever),
            minor_vascular: self.minor_vascular.apply(current.minor_vascular),
            minor_immunologic: self.minor_immunologic.apply(current.minor_immunologic),
            minor_microbiology: self.minor_microbiology.apply(current.minor_microbiology),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
        }
    }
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
        .prefix("api/duke-criteria-for-infective-endocarditis/duke_ie_criterias/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
