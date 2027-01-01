#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pregnancy_ultrasound_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub originating_request_reference: String,
    pub report_status: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    pub scan_type: String,
    pub gestation_weeks: Option<i32>,
    pub fetal_count: Option<i32>,
    pub scan_adequacy: String,
    pub clinical_history: String,
    pub ectopic_pregnancy: bool,
    pub absent_cardiac_activity: bool,
    pub vasa_praevia: bool,
    pub absent_reversed_doppler: bool,
    pub placenta_praevia: bool,
    pub fetal_growth_restriction: bool,
    pub structural_anomaly: bool,
    pub oligohydramnios: bool,
    pub shortened_cervix: bool,
    pub breech_presentation: bool,
    pub findings_narrative: String,
    pub impression: String,
    pub reporting_category: String,
    pub recommended_follow_up: String,
    pub critical_result_communicated: bool,
    pub reported_to: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO pregnancy_ultrasound_test_results (status, originating_request_reference, report_status, performed_date, reported_date, scan_type, gestation_weeks, fetal_count, scan_adequacy, clinical_history, ectopic_pregnancy, absent_cardiac_activity, vasa_praevia, absent_reversed_doppler, placenta_praevia, fetal_growth_restriction, structural_anomaly, oligohydramnios, shortened_cervix, breech_presentation, findings_narrative, impression, reporting_category, recommended_follow_up, critical_result_communicated, reported_to, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.scan_type)
        .bind(self.gestation_weeks)
        .bind(self.fetal_count)
        .bind(&self.scan_adequacy)
        .bind(&self.clinical_history)
        .bind(self.ectopic_pregnancy)
        .bind(self.absent_cardiac_activity)
        .bind(self.vasa_praevia)
        .bind(self.absent_reversed_doppler)
        .bind(self.placenta_praevia)
        .bind(self.fetal_growth_restriction)
        .bind(self.structural_anomaly)
        .bind(self.oligohydramnios)
        .bind(self.shortened_cervix)
        .bind(self.breech_presentation)
        .bind(&self.findings_narrative)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .fetch_one(db)
        .await
    }

    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE pregnancy_ultrasound_test_results SET status = $2, originating_request_reference = $3, report_status = $4, performed_date = $5, reported_date = $6, scan_type = $7, gestation_weeks = $8, fetal_count = $9, scan_adequacy = $10, clinical_history = $11, ectopic_pregnancy = $12, absent_cardiac_activity = $13, vasa_praevia = $14, absent_reversed_doppler = $15, placenta_praevia = $16, fetal_growth_restriction = $17, structural_anomaly = $18, oligohydramnios = $19, shortened_cervix = $20, breech_presentation = $21, findings_narrative = $22, impression = $23, reporting_category = $24, recommended_follow_up = $25, critical_result_communicated = $26, reported_to = $27, patient_id = $28, clinician_id = $29, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.scan_type)
        .bind(self.gestation_weeks)
        .bind(self.fetal_count)
        .bind(&self.scan_adequacy)
        .bind(&self.clinical_history)
        .bind(self.ectopic_pregnancy)
        .bind(self.absent_cardiac_activity)
        .bind(self.vasa_praevia)
        .bind(self.absent_reversed_doppler)
        .bind(self.placenta_praevia)
        .bind(self.fetal_growth_restriction)
        .bind(self.structural_anomaly)
        .bind(self.oligohydramnios)
        .bind(self.shortened_cervix)
        .bind(self.breech_presentation)
        .bind(&self.findings_narrative)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub originating_request_reference: PatchValue<String>,
    #[serde(default)]
    pub report_status: PatchValue<String>,
    #[serde(default)]
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub scan_type: PatchValue<String>,
    #[serde(default)]
    pub gestation_weeks: PatchNullable<i32>,
    #[serde(default)]
    pub fetal_count: PatchNullable<i32>,
    #[serde(default)]
    pub scan_adequacy: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub ectopic_pregnancy: PatchValue<bool>,
    #[serde(default)]
    pub absent_cardiac_activity: PatchValue<bool>,
    #[serde(default)]
    pub vasa_praevia: PatchValue<bool>,
    #[serde(default)]
    pub absent_reversed_doppler: PatchValue<bool>,
    #[serde(default)]
    pub placenta_praevia: PatchValue<bool>,
    #[serde(default)]
    pub fetal_growth_restriction: PatchValue<bool>,
    #[serde(default)]
    pub structural_anomaly: PatchValue<bool>,
    #[serde(default)]
    pub oligohydramnios: PatchValue<bool>,
    #[serde(default)]
    pub shortened_cervix: PatchValue<bool>,
    #[serde(default)]
    pub breech_presentation: PatchValue<bool>,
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
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            originating_request_reference: self.originating_request_reference.apply(current.originating_request_reference),
            report_status: self.report_status.apply(current.report_status),
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            scan_type: self.scan_type.apply(current.scan_type),
            gestation_weeks: self.gestation_weeks.apply(current.gestation_weeks),
            fetal_count: self.fetal_count.apply(current.fetal_count),
            scan_adequacy: self.scan_adequacy.apply(current.scan_adequacy),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            ectopic_pregnancy: self.ectopic_pregnancy.apply(current.ectopic_pregnancy),
            absent_cardiac_activity: self.absent_cardiac_activity.apply(current.absent_cardiac_activity),
            vasa_praevia: self.vasa_praevia.apply(current.vasa_praevia),
            absent_reversed_doppler: self.absent_reversed_doppler.apply(current.absent_reversed_doppler),
            placenta_praevia: self.placenta_praevia.apply(current.placenta_praevia),
            fetal_growth_restriction: self.fetal_growth_restriction.apply(current.fetal_growth_restriction),
            structural_anomaly: self.structural_anomaly.apply(current.structural_anomaly),
            oligohydramnios: self.oligohydramnios.apply(current.oligohydramnios),
            shortened_cervix: self.shortened_cervix.apply(current.shortened_cervix),
            breech_presentation: self.breech_presentation.apply(current.breech_presentation),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            impression: self.impression.apply(current.impression),
            reporting_category: self.reporting_category.apply(current.reporting_category),
            recommended_follow_up: self.recommended_follow_up.apply(current.recommended_follow_up),
            critical_result_communicated: self.critical_result_communicated.apply(current.critical_result_communicated),
            reported_to: self.reported_to.apply(current.reported_to),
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
        .prefix("api/pregnancy-ultrasound-test-result/pregnancy_ultrasound_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
