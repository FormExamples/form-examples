#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hernia_diagnostic_evaluations::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub status: String,
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Option<Date>,
    pub assessment_time: Option<String>,
    pub site_name: String,
    pub duration_of_bulge: String,
    pub pain_score_0_10: Option<i32>,
    pub pain_onset: String,
    pub aggravated_by_straining: String,
    pub aggravated_by_lifting: String,
    pub aggravated_by_coughing: String,
    pub prior_hernia_history: String,
    pub prior_hernia_repair: String,
    pub prior_hernia_repair_mesh: String,
    pub prior_hernia_repair_site: String,
    #[validate(length(max = TEXT_MAX))]
    pub history_notes: String,
    pub risk_chronic_cough: String,
    pub risk_constipation_or_straining: String,
    pub risk_heavy_lifting_occupation: String,
    pub risk_obesity: String,
    pub risk_smoking: String,
    pub risk_family_history: String,
    pub risk_prior_abdominal_surgery: String,
    pub risk_pregnancy: String,
    pub risk_connective_tissue_disorder: String,
    pub risk_ascites: String,
    #[validate(length(max = TEXT_MAX))]
    pub risk_factors_notes: String,
    pub inspection_location: String,
    pub inspection_location_other: String,
    pub bulge_visible_at_rest: String,
    pub bulge_enlarges_on_standing_or_straining: String,
    pub skin_changes: String,
    #[validate(length(max = TEXT_MAX))]
    pub inspection_notes: String,
    pub palpable_mass: String,
    pub cough_impulse_positive: String,
    pub tenderness: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub mass_size_as_cm: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub palpation_notes: String,
    pub reducibility_status: String,
    pub reduces_spontaneously: String,
    pub reduces_with_manual_pressure: String,
    pub does_not_reduce: String,
    #[validate(length(max = TEXT_MAX))]
    pub reducibility_notes: String,
    pub red_flag_severe_pain: String,
    pub red_flag_vomiting: String,
    pub red_flag_fever: String,
    pub red_flag_absolute_constipation: String,
    pub red_flag_erythema_or_discolouration: String,
    pub red_flag_previously_reducible_now_irreducible: String,
    pub red_flag_tachycardia: String,
    #[validate(length(max = TEXT_MAX))]
    pub red_flag_notes: String,
    pub hernia_type: String,
    pub hernia_type_other: String,
    pub inguinal_subtype: String,
    pub laterality: String,
    pub ehs_size_grade: String,
    #[validate(length(max = TEXT_MAX))]
    pub classification_notes: String,
    pub ultrasound_performed: String,
    pub ultrasound_findings: String,
    pub ct_performed: String,
    pub ct_findings: String,
    pub mri_performed: String,
    pub mri_findings: String,
    pub imaging_indication: String,
    #[validate(length(max = TEXT_MAX))]
    pub imaging_notes: String,
    pub differential_lipoma: String,
    pub differential_lymphadenopathy: String,
    pub differential_hydrocele: String,
    pub differential_undescended_testis: String,
    pub differential_femoral_aneurysm: String,
    pub differential_abscess: String,
    pub differential_other: String,
    #[validate(length(max = TEXT_MAX))]
    pub differential_notes: String,
    pub pain_interferes_with_work_or_activity: String,
    pub functional_impact_scale_0_10: Option<i32>,
    pub activity_limitation: String,
    pub management_plan: String,
    pub conservative_detail: String,
    pub referral_made: String,
    pub referral_target_timeframe: String,
    #[validate(length(max = TEXT_MAX))]
    pub management_notes: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO hernia_diagnostic_evaluations (patient_id, clinician_id, status, \
            assessment_date, assessment_time, site_name, duration_of_bulge, \
            pain_score_0_10, pain_onset, aggravated_by_straining, aggravated_by_lifting, \
            aggravated_by_coughing, prior_hernia_history, prior_hernia_repair, \
            prior_hernia_repair_mesh, prior_hernia_repair_site, history_notes, \
            risk_chronic_cough, risk_constipation_or_straining, \
            risk_heavy_lifting_occupation, risk_obesity, risk_smoking, \
            risk_family_history, risk_prior_abdominal_surgery, risk_pregnancy, \
            risk_connective_tissue_disorder, risk_ascites, risk_factors_notes, \
            inspection_location, inspection_location_other, bulge_visible_at_rest, \
            bulge_enlarges_on_standing_or_straining, skin_changes, inspection_notes, \
            palpable_mass, cough_impulse_positive, tenderness, mass_size_as_cm, \
            palpation_notes, reducibility_status, reduces_spontaneously, \
            reduces_with_manual_pressure, does_not_reduce, reducibility_notes, \
            red_flag_severe_pain, red_flag_vomiting, red_flag_fever, \
            red_flag_absolute_constipation, red_flag_erythema_or_discolouration, \
            red_flag_previously_reducible_now_irreducible, red_flag_tachycardia, \
            red_flag_notes, hernia_type, hernia_type_other, inguinal_subtype, \
            laterality, ehs_size_grade, classification_notes, ultrasound_performed, \
            ultrasound_findings, ct_performed, ct_findings, mri_performed, mri_findings, \
            imaging_indication, imaging_notes, differential_lipoma, \
            differential_lymphadenopathy, differential_hydrocele, \
            differential_undescended_testis, differential_femoral_aneurysm, \
            differential_abscess, differential_other, differential_notes, \
            pain_interferes_with_work_or_activity, functional_impact_scale_0_10, \
            activity_limitation, management_plan, conservative_detail, referral_made, \
            referral_target_timeframe, management_notes, additional_notes) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, \
            $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, \
            $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, \
            $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, \
            $64, $65, $66, $67, $68, $69, $70, $71, $72, $73, $74, $75, $76, $77, $78, \
            $79, $80, $81, $82, $83) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.site_name)
        .bind(&self.duration_of_bulge)
        .bind(self.pain_score_0_10)
        .bind(&self.pain_onset)
        .bind(&self.aggravated_by_straining)
        .bind(&self.aggravated_by_lifting)
        .bind(&self.aggravated_by_coughing)
        .bind(&self.prior_hernia_history)
        .bind(&self.prior_hernia_repair)
        .bind(&self.prior_hernia_repair_mesh)
        .bind(&self.prior_hernia_repair_site)
        .bind(&self.history_notes)
        .bind(&self.risk_chronic_cough)
        .bind(&self.risk_constipation_or_straining)
        .bind(&self.risk_heavy_lifting_occupation)
        .bind(&self.risk_obesity)
        .bind(&self.risk_smoking)
        .bind(&self.risk_family_history)
        .bind(&self.risk_prior_abdominal_surgery)
        .bind(&self.risk_pregnancy)
        .bind(&self.risk_connective_tissue_disorder)
        .bind(&self.risk_ascites)
        .bind(&self.risk_factors_notes)
        .bind(&self.inspection_location)
        .bind(&self.inspection_location_other)
        .bind(&self.bulge_visible_at_rest)
        .bind(&self.bulge_enlarges_on_standing_or_straining)
        .bind(&self.skin_changes)
        .bind(&self.inspection_notes)
        .bind(&self.palpable_mass)
        .bind(&self.cough_impulse_positive)
        .bind(&self.tenderness)
        .bind(self.mass_size_as_cm)
        .bind(&self.palpation_notes)
        .bind(&self.reducibility_status)
        .bind(&self.reduces_spontaneously)
        .bind(&self.reduces_with_manual_pressure)
        .bind(&self.does_not_reduce)
        .bind(&self.reducibility_notes)
        .bind(&self.red_flag_severe_pain)
        .bind(&self.red_flag_vomiting)
        .bind(&self.red_flag_fever)
        .bind(&self.red_flag_absolute_constipation)
        .bind(&self.red_flag_erythema_or_discolouration)
        .bind(&self.red_flag_previously_reducible_now_irreducible)
        .bind(&self.red_flag_tachycardia)
        .bind(&self.red_flag_notes)
        .bind(&self.hernia_type)
        .bind(&self.hernia_type_other)
        .bind(&self.inguinal_subtype)
        .bind(&self.laterality)
        .bind(&self.ehs_size_grade)
        .bind(&self.classification_notes)
        .bind(&self.ultrasound_performed)
        .bind(&self.ultrasound_findings)
        .bind(&self.ct_performed)
        .bind(&self.ct_findings)
        .bind(&self.mri_performed)
        .bind(&self.mri_findings)
        .bind(&self.imaging_indication)
        .bind(&self.imaging_notes)
        .bind(&self.differential_lipoma)
        .bind(&self.differential_lymphadenopathy)
        .bind(&self.differential_hydrocele)
        .bind(&self.differential_undescended_testis)
        .bind(&self.differential_femoral_aneurysm)
        .bind(&self.differential_abscess)
        .bind(&self.differential_other)
        .bind(&self.differential_notes)
        .bind(&self.pain_interferes_with_work_or_activity)
        .bind(self.functional_impact_scale_0_10)
        .bind(&self.activity_limitation)
        .bind(&self.management_plan)
        .bind(&self.conservative_detail)
        .bind(&self.referral_made)
        .bind(&self.referral_target_timeframe)
        .bind(&self.management_notes)
        .bind(&self.additional_notes)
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
            "UPDATE hernia_diagnostic_evaluations SET patient_id = $2, clinician_id = $3, \
            status = $4, assessment_date = $5, assessment_time = $6, site_name = $7, \
            duration_of_bulge = $8, pain_score_0_10 = $9, pain_onset = $10, \
            aggravated_by_straining = $11, aggravated_by_lifting = $12, \
            aggravated_by_coughing = $13, prior_hernia_history = $14, \
            prior_hernia_repair = $15, prior_hernia_repair_mesh = $16, \
            prior_hernia_repair_site = $17, history_notes = $18, risk_chronic_cough = \
            $19, risk_constipation_or_straining = $20, risk_heavy_lifting_occupation = \
            $21, risk_obesity = $22, risk_smoking = $23, risk_family_history = $24, \
            risk_prior_abdominal_surgery = $25, risk_pregnancy = $26, \
            risk_connective_tissue_disorder = $27, risk_ascites = $28, \
            risk_factors_notes = $29, inspection_location = $30, \
            inspection_location_other = $31, bulge_visible_at_rest = $32, \
            bulge_enlarges_on_standing_or_straining = $33, skin_changes = $34, \
            inspection_notes = $35, palpable_mass = $36, cough_impulse_positive = $37, \
            tenderness = $38, mass_size_as_cm = $39, palpation_notes = $40, \
            reducibility_status = $41, reduces_spontaneously = $42, \
            reduces_with_manual_pressure = $43, does_not_reduce = $44, \
            reducibility_notes = $45, red_flag_severe_pain = $46, red_flag_vomiting = \
            $47, red_flag_fever = $48, red_flag_absolute_constipation = $49, \
            red_flag_erythema_or_discolouration = $50, \
            red_flag_previously_reducible_now_irreducible = $51, red_flag_tachycardia = \
            $52, red_flag_notes = $53, hernia_type = $54, hernia_type_other = $55, \
            inguinal_subtype = $56, laterality = $57, ehs_size_grade = $58, \
            classification_notes = $59, ultrasound_performed = $60, ultrasound_findings \
            = $61, ct_performed = $62, ct_findings = $63, mri_performed = $64, \
            mri_findings = $65, imaging_indication = $66, imaging_notes = $67, \
            differential_lipoma = $68, differential_lymphadenopathy = $69, \
            differential_hydrocele = $70, differential_undescended_testis = $71, \
            differential_femoral_aneurysm = $72, differential_abscess = $73, \
            differential_other = $74, differential_notes = $75, \
            pain_interferes_with_work_or_activity = $76, functional_impact_scale_0_10 = \
            $77, activity_limitation = $78, management_plan = $79, conservative_detail = \
            $80, referral_made = $81, referral_target_timeframe = $82, management_notes \
            = $83, additional_notes = $84, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($85::timestamptz IS NULL OR updated_at = $85) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.site_name)
        .bind(&self.duration_of_bulge)
        .bind(self.pain_score_0_10)
        .bind(&self.pain_onset)
        .bind(&self.aggravated_by_straining)
        .bind(&self.aggravated_by_lifting)
        .bind(&self.aggravated_by_coughing)
        .bind(&self.prior_hernia_history)
        .bind(&self.prior_hernia_repair)
        .bind(&self.prior_hernia_repair_mesh)
        .bind(&self.prior_hernia_repair_site)
        .bind(&self.history_notes)
        .bind(&self.risk_chronic_cough)
        .bind(&self.risk_constipation_or_straining)
        .bind(&self.risk_heavy_lifting_occupation)
        .bind(&self.risk_obesity)
        .bind(&self.risk_smoking)
        .bind(&self.risk_family_history)
        .bind(&self.risk_prior_abdominal_surgery)
        .bind(&self.risk_pregnancy)
        .bind(&self.risk_connective_tissue_disorder)
        .bind(&self.risk_ascites)
        .bind(&self.risk_factors_notes)
        .bind(&self.inspection_location)
        .bind(&self.inspection_location_other)
        .bind(&self.bulge_visible_at_rest)
        .bind(&self.bulge_enlarges_on_standing_or_straining)
        .bind(&self.skin_changes)
        .bind(&self.inspection_notes)
        .bind(&self.palpable_mass)
        .bind(&self.cough_impulse_positive)
        .bind(&self.tenderness)
        .bind(self.mass_size_as_cm)
        .bind(&self.palpation_notes)
        .bind(&self.reducibility_status)
        .bind(&self.reduces_spontaneously)
        .bind(&self.reduces_with_manual_pressure)
        .bind(&self.does_not_reduce)
        .bind(&self.reducibility_notes)
        .bind(&self.red_flag_severe_pain)
        .bind(&self.red_flag_vomiting)
        .bind(&self.red_flag_fever)
        .bind(&self.red_flag_absolute_constipation)
        .bind(&self.red_flag_erythema_or_discolouration)
        .bind(&self.red_flag_previously_reducible_now_irreducible)
        .bind(&self.red_flag_tachycardia)
        .bind(&self.red_flag_notes)
        .bind(&self.hernia_type)
        .bind(&self.hernia_type_other)
        .bind(&self.inguinal_subtype)
        .bind(&self.laterality)
        .bind(&self.ehs_size_grade)
        .bind(&self.classification_notes)
        .bind(&self.ultrasound_performed)
        .bind(&self.ultrasound_findings)
        .bind(&self.ct_performed)
        .bind(&self.ct_findings)
        .bind(&self.mri_performed)
        .bind(&self.mri_findings)
        .bind(&self.imaging_indication)
        .bind(&self.imaging_notes)
        .bind(&self.differential_lipoma)
        .bind(&self.differential_lymphadenopathy)
        .bind(&self.differential_hydrocele)
        .bind(&self.differential_undescended_testis)
        .bind(&self.differential_femoral_aneurysm)
        .bind(&self.differential_abscess)
        .bind(&self.differential_other)
        .bind(&self.differential_notes)
        .bind(&self.pain_interferes_with_work_or_activity)
        .bind(self.functional_impact_scale_0_10)
        .bind(&self.activity_limitation)
        .bind(&self.management_plan)
        .bind(&self.conservative_detail)
        .bind(&self.referral_made)
        .bind(&self.referral_target_timeframe)
        .bind(&self.management_notes)
        .bind(&self.additional_notes)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub assessment_date: PatchNullable<Date>,
    #[serde(default)]
    pub assessment_time: PatchNullable<String>,
    #[serde(default)]
    pub site_name: PatchValue<String>,
    #[serde(default)]
    pub duration_of_bulge: PatchValue<String>,
    #[serde(default)]
    pub pain_score_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub pain_onset: PatchValue<String>,
    #[serde(default)]
    pub aggravated_by_straining: PatchValue<String>,
    #[serde(default)]
    pub aggravated_by_lifting: PatchValue<String>,
    #[serde(default)]
    pub aggravated_by_coughing: PatchValue<String>,
    #[serde(default)]
    pub prior_hernia_history: PatchValue<String>,
    #[serde(default)]
    pub prior_hernia_repair: PatchValue<String>,
    #[serde(default)]
    pub prior_hernia_repair_mesh: PatchValue<String>,
    #[serde(default)]
    pub prior_hernia_repair_site: PatchValue<String>,
    #[serde(default)]
    pub history_notes: PatchValue<String>,
    #[serde(default)]
    pub risk_chronic_cough: PatchValue<String>,
    #[serde(default)]
    pub risk_constipation_or_straining: PatchValue<String>,
    #[serde(default)]
    pub risk_heavy_lifting_occupation: PatchValue<String>,
    #[serde(default)]
    pub risk_obesity: PatchValue<String>,
    #[serde(default)]
    pub risk_smoking: PatchValue<String>,
    #[serde(default)]
    pub risk_family_history: PatchValue<String>,
    #[serde(default)]
    pub risk_prior_abdominal_surgery: PatchValue<String>,
    #[serde(default)]
    pub risk_pregnancy: PatchValue<String>,
    #[serde(default)]
    pub risk_connective_tissue_disorder: PatchValue<String>,
    #[serde(default)]
    pub risk_ascites: PatchValue<String>,
    #[serde(default)]
    pub risk_factors_notes: PatchValue<String>,
    #[serde(default)]
    pub inspection_location: PatchValue<String>,
    #[serde(default)]
    pub inspection_location_other: PatchValue<String>,
    #[serde(default)]
    pub bulge_visible_at_rest: PatchValue<String>,
    #[serde(default)]
    pub bulge_enlarges_on_standing_or_straining: PatchValue<String>,
    #[serde(default)]
    pub skin_changes: PatchValue<String>,
    #[serde(default)]
    pub inspection_notes: PatchValue<String>,
    #[serde(default)]
    pub palpable_mass: PatchValue<String>,
    #[serde(default)]
    pub cough_impulse_positive: PatchValue<String>,
    #[serde(default)]
    pub tenderness: PatchValue<String>,
    #[serde(default)]
    pub mass_size_as_cm: PatchNullable<f64>,
    #[serde(default)]
    pub palpation_notes: PatchValue<String>,
    #[serde(default)]
    pub reducibility_status: PatchValue<String>,
    #[serde(default)]
    pub reduces_spontaneously: PatchValue<String>,
    #[serde(default)]
    pub reduces_with_manual_pressure: PatchValue<String>,
    #[serde(default)]
    pub does_not_reduce: PatchValue<String>,
    #[serde(default)]
    pub reducibility_notes: PatchValue<String>,
    #[serde(default)]
    pub red_flag_severe_pain: PatchValue<String>,
    #[serde(default)]
    pub red_flag_vomiting: PatchValue<String>,
    #[serde(default)]
    pub red_flag_fever: PatchValue<String>,
    #[serde(default)]
    pub red_flag_absolute_constipation: PatchValue<String>,
    #[serde(default)]
    pub red_flag_erythema_or_discolouration: PatchValue<String>,
    #[serde(default)]
    pub red_flag_previously_reducible_now_irreducible: PatchValue<String>,
    #[serde(default)]
    pub red_flag_tachycardia: PatchValue<String>,
    #[serde(default)]
    pub red_flag_notes: PatchValue<String>,
    #[serde(default)]
    pub hernia_type: PatchValue<String>,
    #[serde(default)]
    pub hernia_type_other: PatchValue<String>,
    #[serde(default)]
    pub inguinal_subtype: PatchValue<String>,
    #[serde(default)]
    pub laterality: PatchValue<String>,
    #[serde(default)]
    pub ehs_size_grade: PatchValue<String>,
    #[serde(default)]
    pub classification_notes: PatchValue<String>,
    #[serde(default)]
    pub ultrasound_performed: PatchValue<String>,
    #[serde(default)]
    pub ultrasound_findings: PatchValue<String>,
    #[serde(default)]
    pub ct_performed: PatchValue<String>,
    #[serde(default)]
    pub ct_findings: PatchValue<String>,
    #[serde(default)]
    pub mri_performed: PatchValue<String>,
    #[serde(default)]
    pub mri_findings: PatchValue<String>,
    #[serde(default)]
    pub imaging_indication: PatchValue<String>,
    #[serde(default)]
    pub imaging_notes: PatchValue<String>,
    #[serde(default)]
    pub differential_lipoma: PatchValue<String>,
    #[serde(default)]
    pub differential_lymphadenopathy: PatchValue<String>,
    #[serde(default)]
    pub differential_hydrocele: PatchValue<String>,
    #[serde(default)]
    pub differential_undescended_testis: PatchValue<String>,
    #[serde(default)]
    pub differential_femoral_aneurysm: PatchValue<String>,
    #[serde(default)]
    pub differential_abscess: PatchValue<String>,
    #[serde(default)]
    pub differential_other: PatchValue<String>,
    #[serde(default)]
    pub differential_notes: PatchValue<String>,
    #[serde(default)]
    pub pain_interferes_with_work_or_activity: PatchValue<String>,
    #[serde(default)]
    pub functional_impact_scale_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub activity_limitation: PatchValue<String>,
    #[serde(default)]
    pub management_plan: PatchValue<String>,
    #[serde(default)]
    pub conservative_detail: PatchValue<String>,
    #[serde(default)]
    pub referral_made: PatchValue<String>,
    #[serde(default)]
    pub referral_target_timeframe: PatchValue<String>,
    #[serde(default)]
    pub management_notes: PatchValue<String>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            assessment_time: self.assessment_time.apply(current.assessment_time),
            site_name: self.site_name.apply(current.site_name),
            duration_of_bulge: self.duration_of_bulge.apply(current.duration_of_bulge),
            pain_score_0_10: self.pain_score_0_10.apply(current.pain_score_0_10),
            pain_onset: self.pain_onset.apply(current.pain_onset),
            aggravated_by_straining: self.aggravated_by_straining.apply(current.aggravated_by_straining),
            aggravated_by_lifting: self.aggravated_by_lifting.apply(current.aggravated_by_lifting),
            aggravated_by_coughing: self.aggravated_by_coughing.apply(current.aggravated_by_coughing),
            prior_hernia_history: self.prior_hernia_history.apply(current.prior_hernia_history),
            prior_hernia_repair: self.prior_hernia_repair.apply(current.prior_hernia_repair),
            prior_hernia_repair_mesh: self.prior_hernia_repair_mesh.apply(current.prior_hernia_repair_mesh),
            prior_hernia_repair_site: self.prior_hernia_repair_site.apply(current.prior_hernia_repair_site),
            history_notes: self.history_notes.apply(current.history_notes),
            risk_chronic_cough: self.risk_chronic_cough.apply(current.risk_chronic_cough),
            risk_constipation_or_straining: self.risk_constipation_or_straining.apply(current.risk_constipation_or_straining),
            risk_heavy_lifting_occupation: self.risk_heavy_lifting_occupation.apply(current.risk_heavy_lifting_occupation),
            risk_obesity: self.risk_obesity.apply(current.risk_obesity),
            risk_smoking: self.risk_smoking.apply(current.risk_smoking),
            risk_family_history: self.risk_family_history.apply(current.risk_family_history),
            risk_prior_abdominal_surgery: self.risk_prior_abdominal_surgery.apply(current.risk_prior_abdominal_surgery),
            risk_pregnancy: self.risk_pregnancy.apply(current.risk_pregnancy),
            risk_connective_tissue_disorder: self.risk_connective_tissue_disorder.apply(current.risk_connective_tissue_disorder),
            risk_ascites: self.risk_ascites.apply(current.risk_ascites),
            risk_factors_notes: self.risk_factors_notes.apply(current.risk_factors_notes),
            inspection_location: self.inspection_location.apply(current.inspection_location),
            inspection_location_other: self.inspection_location_other.apply(current.inspection_location_other),
            bulge_visible_at_rest: self.bulge_visible_at_rest.apply(current.bulge_visible_at_rest),
            bulge_enlarges_on_standing_or_straining: self.bulge_enlarges_on_standing_or_straining.apply(current.bulge_enlarges_on_standing_or_straining),
            skin_changes: self.skin_changes.apply(current.skin_changes),
            inspection_notes: self.inspection_notes.apply(current.inspection_notes),
            palpable_mass: self.palpable_mass.apply(current.palpable_mass),
            cough_impulse_positive: self.cough_impulse_positive.apply(current.cough_impulse_positive),
            tenderness: self.tenderness.apply(current.tenderness),
            mass_size_as_cm: self.mass_size_as_cm.apply(current.mass_size_as_cm),
            palpation_notes: self.palpation_notes.apply(current.palpation_notes),
            reducibility_status: self.reducibility_status.apply(current.reducibility_status),
            reduces_spontaneously: self.reduces_spontaneously.apply(current.reduces_spontaneously),
            reduces_with_manual_pressure: self.reduces_with_manual_pressure.apply(current.reduces_with_manual_pressure),
            does_not_reduce: self.does_not_reduce.apply(current.does_not_reduce),
            reducibility_notes: self.reducibility_notes.apply(current.reducibility_notes),
            red_flag_severe_pain: self.red_flag_severe_pain.apply(current.red_flag_severe_pain),
            red_flag_vomiting: self.red_flag_vomiting.apply(current.red_flag_vomiting),
            red_flag_fever: self.red_flag_fever.apply(current.red_flag_fever),
            red_flag_absolute_constipation: self.red_flag_absolute_constipation.apply(current.red_flag_absolute_constipation),
            red_flag_erythema_or_discolouration: self.red_flag_erythema_or_discolouration.apply(current.red_flag_erythema_or_discolouration),
            red_flag_previously_reducible_now_irreducible: self.red_flag_previously_reducible_now_irreducible.apply(current.red_flag_previously_reducible_now_irreducible),
            red_flag_tachycardia: self.red_flag_tachycardia.apply(current.red_flag_tachycardia),
            red_flag_notes: self.red_flag_notes.apply(current.red_flag_notes),
            hernia_type: self.hernia_type.apply(current.hernia_type),
            hernia_type_other: self.hernia_type_other.apply(current.hernia_type_other),
            inguinal_subtype: self.inguinal_subtype.apply(current.inguinal_subtype),
            laterality: self.laterality.apply(current.laterality),
            ehs_size_grade: self.ehs_size_grade.apply(current.ehs_size_grade),
            classification_notes: self.classification_notes.apply(current.classification_notes),
            ultrasound_performed: self.ultrasound_performed.apply(current.ultrasound_performed),
            ultrasound_findings: self.ultrasound_findings.apply(current.ultrasound_findings),
            ct_performed: self.ct_performed.apply(current.ct_performed),
            ct_findings: self.ct_findings.apply(current.ct_findings),
            mri_performed: self.mri_performed.apply(current.mri_performed),
            mri_findings: self.mri_findings.apply(current.mri_findings),
            imaging_indication: self.imaging_indication.apply(current.imaging_indication),
            imaging_notes: self.imaging_notes.apply(current.imaging_notes),
            differential_lipoma: self.differential_lipoma.apply(current.differential_lipoma),
            differential_lymphadenopathy: self.differential_lymphadenopathy.apply(current.differential_lymphadenopathy),
            differential_hydrocele: self.differential_hydrocele.apply(current.differential_hydrocele),
            differential_undescended_testis: self.differential_undescended_testis.apply(current.differential_undescended_testis),
            differential_femoral_aneurysm: self.differential_femoral_aneurysm.apply(current.differential_femoral_aneurysm),
            differential_abscess: self.differential_abscess.apply(current.differential_abscess),
            differential_other: self.differential_other.apply(current.differential_other),
            differential_notes: self.differential_notes.apply(current.differential_notes),
            pain_interferes_with_work_or_activity: self.pain_interferes_with_work_or_activity.apply(current.pain_interferes_with_work_or_activity),
            functional_impact_scale_0_10: self.functional_impact_scale_0_10.apply(current.functional_impact_scale_0_10),
            activity_limitation: self.activity_limitation.apply(current.activity_limitation),
            management_plan: self.management_plan.apply(current.management_plan),
            conservative_detail: self.conservative_detail.apply(current.conservative_detail),
            referral_made: self.referral_made.apply(current.referral_made),
            referral_target_timeframe: self.referral_target_timeframe.apply(current.referral_target_timeframe),
            management_notes: self.management_notes.apply(current.management_notes),
            additional_notes: self.additional_notes.apply(current.additional_notes),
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
        .prefix("api/hernia-diagnostic-evaluation/hernia_diagnostic_evaluations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
