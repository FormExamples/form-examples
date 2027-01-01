#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::mental_health_act_assessments::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub location: String,
    #[validate(length(max = TEXT_MAX))]
    pub referral_source: String,
    #[validate(length(max = TEXT_MAX))]
    pub reason_for_assessment: String,
    pub person_identifier: String,
    pub age_band: String,
    pub sex: String,
    #[validate(length(max = TEXT_MAX))]
    pub first_language: String,
    #[validate(length(max = TEXT_MAX))]
    pub amhp_name: String,
    pub amhp_approved: String,
    #[validate(length(max = TEXT_MAX))]
    pub doctor1_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub doctor1_gmc_number: String,
    pub doctor1_section12_approved: String,
    pub doctor1_examined_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub doctor2_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub doctor2_gmc_number: String,
    pub doctor2_section12_approved: String,
    pub doctor2_examined_at: Option<DateTimeWithTimeZone>,
    pub prior_acquaintance: String,
    pub mental_disorder_present: String,
    #[validate(length(max = TEXT_MAX))]
    pub mental_disorder_evidence: String,
    pub risk_to_own_health: String,
    pub risk_to_own_safety: String,
    pub risk_to_others: String,
    #[validate(length(max = TEXT_MAX))]
    pub risk_evidence: String,
    pub risk_imminence: String,
    pub least_restrictive_met: String,
    #[validate(length(max = TEXT_MAX))]
    pub alternatives_considered: String,
    pub appropriate_treatment_available: String,
    #[validate(length(max = TEXT_MAX))]
    pub treatment_plan_summary: String,
    pub nearest_relative_identified: String,
    pub nearest_relative_consulted: String,
    pub nearest_relative_objection: String,
    #[validate(length(max = TEXT_MAX))]
    pub consultation_record: String,
    pub recommended_section: String,
    pub outcome: String,
    pub bed_identified: String,
    pub conveyance: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_legal_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO mental_health_act_assessments (patient_id, clinician_id, assessed_at, \
            location, referral_source, reason_for_assessment, person_identifier, age_band, \
            sex, first_language, amhp_name, amhp_approved, doctor1_name, doctor1_gmc_number, \
            doctor1_section12_approved, doctor1_examined_at, doctor2_name, \
            doctor2_gmc_number, doctor2_section12_approved, doctor2_examined_at, \
            prior_acquaintance, mental_disorder_present, mental_disorder_evidence, \
            risk_to_own_health, risk_to_own_safety, risk_to_others, risk_evidence, \
            risk_imminence, least_restrictive_met, alternatives_considered, \
            appropriate_treatment_available, treatment_plan_summary, \
            nearest_relative_identified, nearest_relative_consulted, \
            nearest_relative_objection, consultation_record, recommended_section, outcome, \
            bed_identified, conveyance, clinical_legal_note) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, \
            $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, \
            $40, $41) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.assessed_at)
        .bind(&self.location)
        .bind(&self.referral_source)
        .bind(&self.reason_for_assessment)
        .bind(&self.person_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.first_language)
        .bind(&self.amhp_name)
        .bind(&self.amhp_approved)
        .bind(&self.doctor1_name)
        .bind(&self.doctor1_gmc_number)
        .bind(&self.doctor1_section12_approved)
        .bind(self.doctor1_examined_at)
        .bind(&self.doctor2_name)
        .bind(&self.doctor2_gmc_number)
        .bind(&self.doctor2_section12_approved)
        .bind(self.doctor2_examined_at)
        .bind(&self.prior_acquaintance)
        .bind(&self.mental_disorder_present)
        .bind(&self.mental_disorder_evidence)
        .bind(&self.risk_to_own_health)
        .bind(&self.risk_to_own_safety)
        .bind(&self.risk_to_others)
        .bind(&self.risk_evidence)
        .bind(&self.risk_imminence)
        .bind(&self.least_restrictive_met)
        .bind(&self.alternatives_considered)
        .bind(&self.appropriate_treatment_available)
        .bind(&self.treatment_plan_summary)
        .bind(&self.nearest_relative_identified)
        .bind(&self.nearest_relative_consulted)
        .bind(&self.nearest_relative_objection)
        .bind(&self.consultation_record)
        .bind(&self.recommended_section)
        .bind(&self.outcome)
        .bind(&self.bed_identified)
        .bind(&self.conveyance)
        .bind(&self.clinical_legal_note)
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
            "UPDATE mental_health_act_assessments SET patient_id = $2, clinician_id = $3, \
            assessed_at = $4, location = $5, referral_source = $6, reason_for_assessment \
            = $7, person_identifier = $8, age_band = $9, sex = $10, first_language = \
            $11, amhp_name = $12, amhp_approved = $13, doctor1_name = $14, \
            doctor1_gmc_number = $15, doctor1_section12_approved = $16, \
            doctor1_examined_at = $17, doctor2_name = $18, doctor2_gmc_number = $19, \
            doctor2_section12_approved = $20, doctor2_examined_at = $21, \
            prior_acquaintance = $22, mental_disorder_present = $23, \
            mental_disorder_evidence = $24, risk_to_own_health = $25, risk_to_own_safety \
            = $26, risk_to_others = $27, risk_evidence = $28, risk_imminence = $29, \
            least_restrictive_met = $30, alternatives_considered = $31, \
            appropriate_treatment_available = $32, treatment_plan_summary = $33, \
            nearest_relative_identified = $34, nearest_relative_consulted = $35, \
            nearest_relative_objection = $36, consultation_record = $37, \
            recommended_section = $38, outcome = $39, bed_identified = $40, conveyance = \
            $41, clinical_legal_note = $42, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($43::timestamptz IS NULL OR updated_at = $43) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.assessed_at)
        .bind(&self.location)
        .bind(&self.referral_source)
        .bind(&self.reason_for_assessment)
        .bind(&self.person_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.first_language)
        .bind(&self.amhp_name)
        .bind(&self.amhp_approved)
        .bind(&self.doctor1_name)
        .bind(&self.doctor1_gmc_number)
        .bind(&self.doctor1_section12_approved)
        .bind(self.doctor1_examined_at)
        .bind(&self.doctor2_name)
        .bind(&self.doctor2_gmc_number)
        .bind(&self.doctor2_section12_approved)
        .bind(self.doctor2_examined_at)
        .bind(&self.prior_acquaintance)
        .bind(&self.mental_disorder_present)
        .bind(&self.mental_disorder_evidence)
        .bind(&self.risk_to_own_health)
        .bind(&self.risk_to_own_safety)
        .bind(&self.risk_to_others)
        .bind(&self.risk_evidence)
        .bind(&self.risk_imminence)
        .bind(&self.least_restrictive_met)
        .bind(&self.alternatives_considered)
        .bind(&self.appropriate_treatment_available)
        .bind(&self.treatment_plan_summary)
        .bind(&self.nearest_relative_identified)
        .bind(&self.nearest_relative_consulted)
        .bind(&self.nearest_relative_objection)
        .bind(&self.consultation_record)
        .bind(&self.recommended_section)
        .bind(&self.outcome)
        .bind(&self.bed_identified)
        .bind(&self.conveyance)
        .bind(&self.clinical_legal_note)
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
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub location: PatchValue<String>,
    #[serde(default)]
    pub referral_source: PatchValue<String>,
    #[serde(default)]
    pub reason_for_assessment: PatchValue<String>,
    #[serde(default)]
    pub person_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub first_language: PatchValue<String>,
    #[serde(default)]
    pub amhp_name: PatchValue<String>,
    #[serde(default)]
    pub amhp_approved: PatchValue<String>,
    #[serde(default)]
    pub doctor1_name: PatchValue<String>,
    #[serde(default)]
    pub doctor1_gmc_number: PatchValue<String>,
    #[serde(default)]
    pub doctor1_section12_approved: PatchValue<String>,
    #[serde(default)]
    pub doctor1_examined_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub doctor2_name: PatchValue<String>,
    #[serde(default)]
    pub doctor2_gmc_number: PatchValue<String>,
    #[serde(default)]
    pub doctor2_section12_approved: PatchValue<String>,
    #[serde(default)]
    pub doctor2_examined_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub prior_acquaintance: PatchValue<String>,
    #[serde(default)]
    pub mental_disorder_present: PatchValue<String>,
    #[serde(default)]
    pub mental_disorder_evidence: PatchValue<String>,
    #[serde(default)]
    pub risk_to_own_health: PatchValue<String>,
    #[serde(default)]
    pub risk_to_own_safety: PatchValue<String>,
    #[serde(default)]
    pub risk_to_others: PatchValue<String>,
    #[serde(default)]
    pub risk_evidence: PatchValue<String>,
    #[serde(default)]
    pub risk_imminence: PatchValue<String>,
    #[serde(default)]
    pub least_restrictive_met: PatchValue<String>,
    #[serde(default)]
    pub alternatives_considered: PatchValue<String>,
    #[serde(default)]
    pub appropriate_treatment_available: PatchValue<String>,
    #[serde(default)]
    pub treatment_plan_summary: PatchValue<String>,
    #[serde(default)]
    pub nearest_relative_identified: PatchValue<String>,
    #[serde(default)]
    pub nearest_relative_consulted: PatchValue<String>,
    #[serde(default)]
    pub nearest_relative_objection: PatchValue<String>,
    #[serde(default)]
    pub consultation_record: PatchValue<String>,
    #[serde(default)]
    pub recommended_section: PatchValue<String>,
    #[serde(default)]
    pub outcome: PatchValue<String>,
    #[serde(default)]
    pub bed_identified: PatchValue<String>,
    #[serde(default)]
    pub conveyance: PatchValue<String>,
    #[serde(default)]
    pub clinical_legal_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            location: self.location.apply(current.location),
            referral_source: self.referral_source.apply(current.referral_source),
            reason_for_assessment: self.reason_for_assessment.apply(current.reason_for_assessment),
            person_identifier: self.person_identifier.apply(current.person_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            first_language: self.first_language.apply(current.first_language),
            amhp_name: self.amhp_name.apply(current.amhp_name),
            amhp_approved: self.amhp_approved.apply(current.amhp_approved),
            doctor1_name: self.doctor1_name.apply(current.doctor1_name),
            doctor1_gmc_number: self.doctor1_gmc_number.apply(current.doctor1_gmc_number),
            doctor1_section12_approved: self.doctor1_section12_approved.apply(current.doctor1_section12_approved),
            doctor1_examined_at: self.doctor1_examined_at.apply(current.doctor1_examined_at),
            doctor2_name: self.doctor2_name.apply(current.doctor2_name),
            doctor2_gmc_number: self.doctor2_gmc_number.apply(current.doctor2_gmc_number),
            doctor2_section12_approved: self.doctor2_section12_approved.apply(current.doctor2_section12_approved),
            doctor2_examined_at: self.doctor2_examined_at.apply(current.doctor2_examined_at),
            prior_acquaintance: self.prior_acquaintance.apply(current.prior_acquaintance),
            mental_disorder_present: self.mental_disorder_present.apply(current.mental_disorder_present),
            mental_disorder_evidence: self.mental_disorder_evidence.apply(current.mental_disorder_evidence),
            risk_to_own_health: self.risk_to_own_health.apply(current.risk_to_own_health),
            risk_to_own_safety: self.risk_to_own_safety.apply(current.risk_to_own_safety),
            risk_to_others: self.risk_to_others.apply(current.risk_to_others),
            risk_evidence: self.risk_evidence.apply(current.risk_evidence),
            risk_imminence: self.risk_imminence.apply(current.risk_imminence),
            least_restrictive_met: self.least_restrictive_met.apply(current.least_restrictive_met),
            alternatives_considered: self.alternatives_considered.apply(current.alternatives_considered),
            appropriate_treatment_available: self.appropriate_treatment_available.apply(current.appropriate_treatment_available),
            treatment_plan_summary: self.treatment_plan_summary.apply(current.treatment_plan_summary),
            nearest_relative_identified: self.nearest_relative_identified.apply(current.nearest_relative_identified),
            nearest_relative_consulted: self.nearest_relative_consulted.apply(current.nearest_relative_consulted),
            nearest_relative_objection: self.nearest_relative_objection.apply(current.nearest_relative_objection),
            consultation_record: self.consultation_record.apply(current.consultation_record),
            recommended_section: self.recommended_section.apply(current.recommended_section),
            outcome: self.outcome.apply(current.outcome),
            bed_identified: self.bed_identified.apply(current.bed_identified),
            conveyance: self.conveyance.apply(current.conveyance),
            clinical_legal_note: self.clinical_legal_note.apply(current.clinical_legal_note),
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
        .prefix("api/mental-health-act-assessment/mental_health_act_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
