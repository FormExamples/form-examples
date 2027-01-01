#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::diabetes_eye_screenings::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub grader_name: String,
    pub grader_role: String,
    #[validate(custom(function = "plausible_date"))]
    pub graded_at: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub image_captured_at: Option<Date>,
    pub imaging_media: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub diabetes_type: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub years_since_diagnosis: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub previous_screen_date: Option<Date>,
    pub previous_screen_result: String,
    pub right_retinopathy_grade: String,
    pub right_maculopathy_grade: String,
    pub right_photocoagulation: String,
    pub right_ungradable: String,
    #[validate(length(max = TEXT_MAX))]
    pub right_visual_acuity: String,
    pub left_retinopathy_grade: String,
    pub left_maculopathy_grade: String,
    pub left_photocoagulation: String,
    pub left_ungradable: String,
    #[validate(length(max = TEXT_MAX))]
    pub left_visual_acuity: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_context: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO diabetes_eye_screenings (patient_id, clinician_id, grader_name, \
            grader_role, graded_at, image_captured_at, imaging_media, patient_identifier, \
            age_band, diabetes_type, years_since_diagnosis, previous_screen_date, \
            previous_screen_result, right_retinopathy_grade, right_maculopathy_grade, \
            right_photocoagulation, right_ungradable, right_visual_acuity, \
            left_retinopathy_grade, left_maculopathy_grade, left_photocoagulation, \
            left_ungradable, left_visual_acuity, clinical_context) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, \
            $22, $23, $24) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.grader_name)
        .bind(&self.grader_role)
        .bind(self.graded_at)
        .bind(self.image_captured_at)
        .bind(&self.imaging_media)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.diabetes_type)
        .bind(self.years_since_diagnosis)
        .bind(self.previous_screen_date)
        .bind(&self.previous_screen_result)
        .bind(&self.right_retinopathy_grade)
        .bind(&self.right_maculopathy_grade)
        .bind(&self.right_photocoagulation)
        .bind(&self.right_ungradable)
        .bind(&self.right_visual_acuity)
        .bind(&self.left_retinopathy_grade)
        .bind(&self.left_maculopathy_grade)
        .bind(&self.left_photocoagulation)
        .bind(&self.left_ungradable)
        .bind(&self.left_visual_acuity)
        .bind(&self.clinical_context)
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
            "UPDATE diabetes_eye_screenings SET patient_id = $2, clinician_id = $3, \
            grader_name = $4, grader_role = $5, graded_at = $6, image_captured_at = $7, \
            imaging_media = $8, patient_identifier = $9, age_band = $10, diabetes_type = \
            $11, years_since_diagnosis = $12, previous_screen_date = $13, \
            previous_screen_result = $14, right_retinopathy_grade = $15, \
            right_maculopathy_grade = $16, right_photocoagulation = $17, \
            right_ungradable = $18, right_visual_acuity = $19, left_retinopathy_grade = \
            $20, left_maculopathy_grade = $21, left_photocoagulation = $22, \
            left_ungradable = $23, left_visual_acuity = $24, clinical_context = $25, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($26::timestamptz IS NULL OR updated_at = $26) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.grader_name)
        .bind(&self.grader_role)
        .bind(self.graded_at)
        .bind(self.image_captured_at)
        .bind(&self.imaging_media)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.diabetes_type)
        .bind(self.years_since_diagnosis)
        .bind(self.previous_screen_date)
        .bind(&self.previous_screen_result)
        .bind(&self.right_retinopathy_grade)
        .bind(&self.right_maculopathy_grade)
        .bind(&self.right_photocoagulation)
        .bind(&self.right_ungradable)
        .bind(&self.right_visual_acuity)
        .bind(&self.left_retinopathy_grade)
        .bind(&self.left_maculopathy_grade)
        .bind(&self.left_photocoagulation)
        .bind(&self.left_ungradable)
        .bind(&self.left_visual_acuity)
        .bind(&self.clinical_context)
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
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub grader_name: PatchValue<String>,
    #[serde(default)]
    pub grader_role: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchNullable<Date>,
    #[serde(default)]
    pub image_captured_at: PatchNullable<Date>,
    #[serde(default)]
    pub imaging_media: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub diabetes_type: PatchValue<String>,
    #[serde(default)]
    pub years_since_diagnosis: PatchNullable<f64>,
    #[serde(default)]
    pub previous_screen_date: PatchNullable<Date>,
    #[serde(default)]
    pub previous_screen_result: PatchValue<String>,
    #[serde(default)]
    pub right_retinopathy_grade: PatchValue<String>,
    #[serde(default)]
    pub right_maculopathy_grade: PatchValue<String>,
    #[serde(default)]
    pub right_photocoagulation: PatchValue<String>,
    #[serde(default)]
    pub right_ungradable: PatchValue<String>,
    #[serde(default)]
    pub right_visual_acuity: PatchValue<String>,
    #[serde(default)]
    pub left_retinopathy_grade: PatchValue<String>,
    #[serde(default)]
    pub left_maculopathy_grade: PatchValue<String>,
    #[serde(default)]
    pub left_photocoagulation: PatchValue<String>,
    #[serde(default)]
    pub left_ungradable: PatchValue<String>,
    #[serde(default)]
    pub left_visual_acuity: PatchValue<String>,
    #[serde(default)]
    pub clinical_context: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            grader_name: self.grader_name.apply(current.grader_name),
            grader_role: self.grader_role.apply(current.grader_role),
            graded_at: self.graded_at.apply(current.graded_at),
            image_captured_at: self.image_captured_at.apply(current.image_captured_at),
            imaging_media: self.imaging_media.apply(current.imaging_media),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            diabetes_type: self.diabetes_type.apply(current.diabetes_type),
            years_since_diagnosis: self.years_since_diagnosis.apply(current.years_since_diagnosis),
            previous_screen_date: self.previous_screen_date.apply(current.previous_screen_date),
            previous_screen_result: self.previous_screen_result.apply(current.previous_screen_result),
            right_retinopathy_grade: self.right_retinopathy_grade.apply(current.right_retinopathy_grade),
            right_maculopathy_grade: self.right_maculopathy_grade.apply(current.right_maculopathy_grade),
            right_photocoagulation: self.right_photocoagulation.apply(current.right_photocoagulation),
            right_ungradable: self.right_ungradable.apply(current.right_ungradable),
            right_visual_acuity: self.right_visual_acuity.apply(current.right_visual_acuity),
            left_retinopathy_grade: self.left_retinopathy_grade.apply(current.left_retinopathy_grade),
            left_maculopathy_grade: self.left_maculopathy_grade.apply(current.left_maculopathy_grade),
            left_photocoagulation: self.left_photocoagulation.apply(current.left_photocoagulation),
            left_ungradable: self.left_ungradable.apply(current.left_ungradable),
            left_visual_acuity: self.left_visual_acuity.apply(current.left_visual_acuity),
            clinical_context: self.clinical_context.apply(current.clinical_context),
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
        .prefix("api/diabetes-eye-screening/diabetes_eye_screenings/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
