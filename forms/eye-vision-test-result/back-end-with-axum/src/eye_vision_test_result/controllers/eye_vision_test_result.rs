#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::eye_vision_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub originating_request_reference: String,
    pub report_status: String,
    pub test_type: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    pub clinical_history: String,
    pub visual_acuity_right: String,
    pub visual_acuity_left: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub intraocular_pressure_right_mmhg: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub intraocular_pressure_left_mmhg: Option<f64>,
    pub visual_field_result: String,
    pub reduced_visual_acuity: bool,
    pub visual_field_defect: bool,
    pub raised_intraocular_pressure: bool,
    pub diabetic_retinopathy: bool,
    pub optic_disc_abnormality: bool,
    pub macular_abnormality: bool,
    pub normal_examination: bool,
    pub retinopathy_grade: String,
    pub findings_narrative: String,
    pub impression: String,
    pub reporting_category: String,
    pub recommended_follow_up: String,
    pub critical_result_communicated: bool,
    pub reported_to: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO eye_vision_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, test_type, performed_date, \
            reported_date, clinical_history, visual_acuity_right, visual_acuity_left, \
            intraocular_pressure_right_mmhg, intraocular_pressure_left_mmhg, \
            visual_field_result, reduced_visual_acuity, visual_field_defect, \
            raised_intraocular_pressure, diabetic_retinopathy, optic_disc_abnormality, \
            macular_abnormality, normal_examination, retinopathy_grade, \
            findings_narrative, impression, reporting_category, recommended_follow_up, \
            critical_result_communicated, reported_to) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(&self.test_type)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.clinical_history)
        .bind(&self.visual_acuity_right)
        .bind(&self.visual_acuity_left)
        .bind(self.intraocular_pressure_right_mmhg)
        .bind(self.intraocular_pressure_left_mmhg)
        .bind(&self.visual_field_result)
        .bind(self.reduced_visual_acuity)
        .bind(self.visual_field_defect)
        .bind(self.raised_intraocular_pressure)
        .bind(self.diabetic_retinopathy)
        .bind(self.optic_disc_abnormality)
        .bind(self.macular_abnormality)
        .bind(self.normal_examination)
        .bind(&self.retinopathy_grade)
        .bind(&self.findings_narrative)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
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
            "UPDATE eye_vision_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, test_type = $6, \
            performed_date = $7, reported_date = $8, clinical_history = $9, \
            visual_acuity_right = $10, visual_acuity_left = $11, \
            intraocular_pressure_right_mmhg = $12, intraocular_pressure_left_mmhg = $13, \
            visual_field_result = $14, reduced_visual_acuity = $15, visual_field_defect \
            = $16, raised_intraocular_pressure = $17, diabetic_retinopathy = $18, \
            optic_disc_abnormality = $19, macular_abnormality = $20, normal_examination \
            = $21, retinopathy_grade = $22, findings_narrative = $23, impression = $24, \
            reporting_category = $25, recommended_follow_up = $26, \
            critical_result_communicated = $27, reported_to = $28, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($29::timestamptz IS NULL OR updated_at = $29) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(&self.test_type)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.clinical_history)
        .bind(&self.visual_acuity_right)
        .bind(&self.visual_acuity_left)
        .bind(self.intraocular_pressure_right_mmhg)
        .bind(self.intraocular_pressure_left_mmhg)
        .bind(&self.visual_field_result)
        .bind(self.reduced_visual_acuity)
        .bind(self.visual_field_defect)
        .bind(self.raised_intraocular_pressure)
        .bind(self.diabetic_retinopathy)
        .bind(self.optic_disc_abnormality)
        .bind(self.macular_abnormality)
        .bind(self.normal_examination)
        .bind(&self.retinopathy_grade)
        .bind(&self.findings_narrative)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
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
    pub clinician_id: PatchValue<Uuid>,
    #[serde(default)]
    pub originating_request_reference: PatchValue<String>,
    #[serde(default)]
    pub report_status: PatchValue<String>,
    #[serde(default)]
    pub test_type: PatchValue<String>,
    #[serde(default)]
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub visual_acuity_right: PatchValue<String>,
    #[serde(default)]
    pub visual_acuity_left: PatchValue<String>,
    #[serde(default)]
    pub intraocular_pressure_right_mmhg: PatchNullable<f64>,
    #[serde(default)]
    pub intraocular_pressure_left_mmhg: PatchNullable<f64>,
    #[serde(default)]
    pub visual_field_result: PatchValue<String>,
    #[serde(default)]
    pub reduced_visual_acuity: PatchValue<bool>,
    #[serde(default)]
    pub visual_field_defect: PatchValue<bool>,
    #[serde(default)]
    pub raised_intraocular_pressure: PatchValue<bool>,
    #[serde(default)]
    pub diabetic_retinopathy: PatchValue<bool>,
    #[serde(default)]
    pub optic_disc_abnormality: PatchValue<bool>,
    #[serde(default)]
    pub macular_abnormality: PatchValue<bool>,
    #[serde(default)]
    pub normal_examination: PatchValue<bool>,
    #[serde(default)]
    pub retinopathy_grade: PatchValue<String>,
    #[serde(default)]
    pub findings_narrative: PatchValue<String>,
    #[serde(default)]
    pub impression: PatchValue<String>,
    #[serde(default)]
    pub reporting_category: PatchValue<String>,
    #[serde(default)]
    pub recommended_follow_up: PatchValue<String>,
    #[serde(default)]
    pub critical_result_communicated: PatchValue<bool>,
    #[serde(default)]
    pub reported_to: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            originating_request_reference: self.originating_request_reference.apply(current.originating_request_reference),
            report_status: self.report_status.apply(current.report_status),
            test_type: self.test_type.apply(current.test_type),
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            visual_acuity_right: self.visual_acuity_right.apply(current.visual_acuity_right),
            visual_acuity_left: self.visual_acuity_left.apply(current.visual_acuity_left),
            intraocular_pressure_right_mmhg: self.intraocular_pressure_right_mmhg.apply(current.intraocular_pressure_right_mmhg),
            intraocular_pressure_left_mmhg: self.intraocular_pressure_left_mmhg.apply(current.intraocular_pressure_left_mmhg),
            visual_field_result: self.visual_field_result.apply(current.visual_field_result),
            reduced_visual_acuity: self.reduced_visual_acuity.apply(current.reduced_visual_acuity),
            visual_field_defect: self.visual_field_defect.apply(current.visual_field_defect),
            raised_intraocular_pressure: self.raised_intraocular_pressure.apply(current.raised_intraocular_pressure),
            diabetic_retinopathy: self.diabetic_retinopathy.apply(current.diabetic_retinopathy),
            optic_disc_abnormality: self.optic_disc_abnormality.apply(current.optic_disc_abnormality),
            macular_abnormality: self.macular_abnormality.apply(current.macular_abnormality),
            normal_examination: self.normal_examination.apply(current.normal_examination),
            retinopathy_grade: self.retinopathy_grade.apply(current.retinopathy_grade),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            impression: self.impression.apply(current.impression),
            reporting_category: self.reporting_category.apply(current.reporting_category),
            recommended_follow_up: self.recommended_follow_up.apply(current.recommended_follow_up),
            critical_result_communicated: self.critical_result_communicated.apply(current.critical_result_communicated),
            reported_to: self.reported_to.apply(current.reported_to),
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
        .prefix("api/eye-vision-test-result/eye_vision_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
