#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hearing_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub originating_request_reference: String,
    pub report_status: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    pub test_type: String,
    pub test_reliability: String,
    pub clinical_history: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub pure_tone_average_right_db: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub pure_tone_average_left_db: Option<f64>,
    pub hearing_loss_type_right: String,
    pub hearing_loss_type_left: String,
    pub hearing_loss_severity_right: String,
    pub hearing_loss_severity_left: String,
    pub tympanometry_type_right: String,
    pub tympanometry_type_left: String,
    pub hearing_loss_present: bool,
    pub asymmetric_loss: bool,
    pub sudden_sensorineural_loss: bool,
    pub conductive_component: bool,
    pub normal_hearing: bool,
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
            "INSERT INTO hearing_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            test_type, test_reliability, clinical_history, pure_tone_average_right_db, \
            pure_tone_average_left_db, hearing_loss_type_right, hearing_loss_type_left, \
            hearing_loss_severity_right, hearing_loss_severity_left, \
            tympanometry_type_right, tympanometry_type_left, hearing_loss_present, \
            asymmetric_loss, sudden_sensorineural_loss, conductive_component, \
            normal_hearing, findings_narrative, impression, reporting_category, \
            recommended_follow_up, critical_result_communicated, reported_to) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, \
            $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.test_type)
        .bind(&self.test_reliability)
        .bind(&self.clinical_history)
        .bind(self.pure_tone_average_right_db)
        .bind(self.pure_tone_average_left_db)
        .bind(&self.hearing_loss_type_right)
        .bind(&self.hearing_loss_type_left)
        .bind(&self.hearing_loss_severity_right)
        .bind(&self.hearing_loss_severity_left)
        .bind(&self.tympanometry_type_right)
        .bind(&self.tympanometry_type_left)
        .bind(self.hearing_loss_present)
        .bind(self.asymmetric_loss)
        .bind(self.sudden_sensorineural_loss)
        .bind(self.conductive_component)
        .bind(self.normal_hearing)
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
            "UPDATE hearing_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, performed_date = $6, \
            reported_date = $7, test_type = $8, test_reliability = $9, clinical_history \
            = $10, pure_tone_average_right_db = $11, pure_tone_average_left_db = $12, \
            hearing_loss_type_right = $13, hearing_loss_type_left = $14, \
            hearing_loss_severity_right = $15, hearing_loss_severity_left = $16, \
            tympanometry_type_right = $17, tympanometry_type_left = $18, \
            hearing_loss_present = $19, asymmetric_loss = $20, sudden_sensorineural_loss \
            = $21, conductive_component = $22, normal_hearing = $23, findings_narrative \
            = $24, impression = $25, reporting_category = $26, recommended_follow_up = \
            $27, critical_result_communicated = $28, reported_to = $29, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.test_type)
        .bind(&self.test_reliability)
        .bind(&self.clinical_history)
        .bind(self.pure_tone_average_right_db)
        .bind(self.pure_tone_average_left_db)
        .bind(&self.hearing_loss_type_right)
        .bind(&self.hearing_loss_type_left)
        .bind(&self.hearing_loss_severity_right)
        .bind(&self.hearing_loss_severity_left)
        .bind(&self.tympanometry_type_right)
        .bind(&self.tympanometry_type_left)
        .bind(self.hearing_loss_present)
        .bind(self.asymmetric_loss)
        .bind(self.sudden_sensorineural_loss)
        .bind(self.conductive_component)
        .bind(self.normal_hearing)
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
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub test_type: PatchValue<String>,
    #[serde(default)]
    pub test_reliability: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub pure_tone_average_right_db: PatchNullable<f64>,
    #[serde(default)]
    pub pure_tone_average_left_db: PatchNullable<f64>,
    #[serde(default)]
    pub hearing_loss_type_right: PatchValue<String>,
    #[serde(default)]
    pub hearing_loss_type_left: PatchValue<String>,
    #[serde(default)]
    pub hearing_loss_severity_right: PatchValue<String>,
    #[serde(default)]
    pub hearing_loss_severity_left: PatchValue<String>,
    #[serde(default)]
    pub tympanometry_type_right: PatchValue<String>,
    #[serde(default)]
    pub tympanometry_type_left: PatchValue<String>,
    #[serde(default)]
    pub hearing_loss_present: PatchValue<bool>,
    #[serde(default)]
    pub asymmetric_loss: PatchValue<bool>,
    #[serde(default)]
    pub sudden_sensorineural_loss: PatchValue<bool>,
    #[serde(default)]
    pub conductive_component: PatchValue<bool>,
    #[serde(default)]
    pub normal_hearing: PatchValue<bool>,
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
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            test_type: self.test_type.apply(current.test_type),
            test_reliability: self.test_reliability.apply(current.test_reliability),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            pure_tone_average_right_db: self.pure_tone_average_right_db.apply(current.pure_tone_average_right_db),
            pure_tone_average_left_db: self.pure_tone_average_left_db.apply(current.pure_tone_average_left_db),
            hearing_loss_type_right: self.hearing_loss_type_right.apply(current.hearing_loss_type_right),
            hearing_loss_type_left: self.hearing_loss_type_left.apply(current.hearing_loss_type_left),
            hearing_loss_severity_right: self.hearing_loss_severity_right.apply(current.hearing_loss_severity_right),
            hearing_loss_severity_left: self.hearing_loss_severity_left.apply(current.hearing_loss_severity_left),
            tympanometry_type_right: self.tympanometry_type_right.apply(current.tympanometry_type_right),
            tympanometry_type_left: self.tympanometry_type_left.apply(current.tympanometry_type_left),
            hearing_loss_present: self.hearing_loss_present.apply(current.hearing_loss_present),
            asymmetric_loss: self.asymmetric_loss.apply(current.asymmetric_loss),
            sudden_sensorineural_loss: self.sudden_sensorineural_loss.apply(current.sudden_sensorineural_loss),
            conductive_component: self.conductive_component.apply(current.conductive_component),
            normal_hearing: self.normal_hearing.apply(current.normal_hearing),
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
        .prefix("api/hearing-test-result/hearing_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
