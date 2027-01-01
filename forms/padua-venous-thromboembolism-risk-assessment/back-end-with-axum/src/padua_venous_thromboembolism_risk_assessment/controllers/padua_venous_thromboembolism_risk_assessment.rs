#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::padua_venous_thromboembolism_risk_assessments::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clinician_name: String,
    pub clinician_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    #[validate(length(max = TEXT_MAX))]
    pub admission_reason: String,
    pub patient_identifier: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub age_years: Option<f64>,
    pub sex: String,
    pub active_cancer: String,
    pub previous_vte: String,
    pub reduced_mobility: String,
    pub known_thrombophilia: String,
    pub recent_trauma_or_surgery: String,
    pub heart_or_respiratory_failure: String,
    pub acute_mi_or_ischaemic_stroke: String,
    pub acute_infection_or_rheumatological: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub body_mass_index: Option<f64>,
    pub ongoing_hormonal_treatment: String,
    pub active_bleeding: String,
    pub high_bleeding_risk: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO padua_venous_thromboembolism_risk_assessments (patient_id, \
            clinician_id, clinician_name, clinician_role, assessed_at, care_setting, \
            admission_reason, patient_identifier, age_years, sex, active_cancer, \
            previous_vte, reduced_mobility, known_thrombophilia, recent_trauma_or_surgery, \
            heart_or_respiratory_failure, acute_mi_or_ischaemic_stroke, \
            acute_infection_or_rheumatological, body_mass_index, ongoing_hormonal_treatment, \
            active_bleeding, high_bleeding_risk, clinical_note) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.admission_reason)
        .bind(&self.patient_identifier)
        .bind(self.age_years)
        .bind(&self.sex)
        .bind(&self.active_cancer)
        .bind(&self.previous_vte)
        .bind(&self.reduced_mobility)
        .bind(&self.known_thrombophilia)
        .bind(&self.recent_trauma_or_surgery)
        .bind(&self.heart_or_respiratory_failure)
        .bind(&self.acute_mi_or_ischaemic_stroke)
        .bind(&self.acute_infection_or_rheumatological)
        .bind(self.body_mass_index)
        .bind(&self.ongoing_hormonal_treatment)
        .bind(&self.active_bleeding)
        .bind(&self.high_bleeding_risk)
        .bind(&self.clinical_note)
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
            "UPDATE padua_venous_thromboembolism_risk_assessments SET patient_id = $2, \
            clinician_id = $3, clinician_name = $4, clinician_role = $5, assessed_at = \
            $6, care_setting = $7, admission_reason = $8, patient_identifier = $9, \
            age_years = $10, sex = $11, active_cancer = $12, previous_vte = $13, \
            reduced_mobility = $14, known_thrombophilia = $15, recent_trauma_or_surgery \
            = $16, heart_or_respiratory_failure = $17, acute_mi_or_ischaemic_stroke = \
            $18, acute_infection_or_rheumatological = $19, body_mass_index = $20, \
            ongoing_hormonal_treatment = $21, active_bleeding = $22, high_bleeding_risk \
            = $23, clinical_note = $24, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL AND ($25::timestamptz IS NULL OR updated_at = $25) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.admission_reason)
        .bind(&self.patient_identifier)
        .bind(self.age_years)
        .bind(&self.sex)
        .bind(&self.active_cancer)
        .bind(&self.previous_vte)
        .bind(&self.reduced_mobility)
        .bind(&self.known_thrombophilia)
        .bind(&self.recent_trauma_or_surgery)
        .bind(&self.heart_or_respiratory_failure)
        .bind(&self.acute_mi_or_ischaemic_stroke)
        .bind(&self.acute_infection_or_rheumatological)
        .bind(self.body_mass_index)
        .bind(&self.ongoing_hormonal_treatment)
        .bind(&self.active_bleeding)
        .bind(&self.high_bleeding_risk)
        .bind(&self.clinical_note)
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
    pub clinician_name: PatchValue<String>,
    #[serde(default)]
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub admission_reason: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_years: PatchNullable<f64>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub active_cancer: PatchValue<String>,
    #[serde(default)]
    pub previous_vte: PatchValue<String>,
    #[serde(default)]
    pub reduced_mobility: PatchValue<String>,
    #[serde(default)]
    pub known_thrombophilia: PatchValue<String>,
    #[serde(default)]
    pub recent_trauma_or_surgery: PatchValue<String>,
    #[serde(default)]
    pub heart_or_respiratory_failure: PatchValue<String>,
    #[serde(default)]
    pub acute_mi_or_ischaemic_stroke: PatchValue<String>,
    #[serde(default)]
    pub acute_infection_or_rheumatological: PatchValue<String>,
    #[serde(default)]
    pub body_mass_index: PatchNullable<f64>,
    #[serde(default)]
    pub ongoing_hormonal_treatment: PatchValue<String>,
    #[serde(default)]
    pub active_bleeding: PatchValue<String>,
    #[serde(default)]
    pub high_bleeding_risk: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            admission_reason: self.admission_reason.apply(current.admission_reason),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_years: self.age_years.apply(current.age_years),
            sex: self.sex.apply(current.sex),
            active_cancer: self.active_cancer.apply(current.active_cancer),
            previous_vte: self.previous_vte.apply(current.previous_vte),
            reduced_mobility: self.reduced_mobility.apply(current.reduced_mobility),
            known_thrombophilia: self.known_thrombophilia.apply(current.known_thrombophilia),
            recent_trauma_or_surgery: self.recent_trauma_or_surgery.apply(current.recent_trauma_or_surgery),
            heart_or_respiratory_failure: self.heart_or_respiratory_failure.apply(current.heart_or_respiratory_failure),
            acute_mi_or_ischaemic_stroke: self.acute_mi_or_ischaemic_stroke.apply(current.acute_mi_or_ischaemic_stroke),
            acute_infection_or_rheumatological: self.acute_infection_or_rheumatological.apply(current.acute_infection_or_rheumatological),
            body_mass_index: self.body_mass_index.apply(current.body_mass_index),
            ongoing_hormonal_treatment: self.ongoing_hormonal_treatment.apply(current.ongoing_hormonal_treatment),
            active_bleeding: self.active_bleeding.apply(current.active_bleeding),
            high_bleeding_risk: self.high_bleeding_risk.apply(current.high_bleeding_risk),
            clinical_note: self.clinical_note.apply(current.clinical_note),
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
        .prefix("api/padua-venous-thromboembolism-risk-assessment/padua_venous_thromboembolism_risk_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
