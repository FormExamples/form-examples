#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::learning_disability_annual_health_checks::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_name: String,
    pub clinician_role: String,
    #[validate(custom(function = "plausible_date"))]
    pub checked_on: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub practice_name: String,
    pub easy_read_invitation_sent: String,
    pub pre_check_done: String,
    pub person_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub ld_register_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub main_carer: String,
    #[validate(length(max = TEXT_MAX))]
    pub communication_needs: String,
    pub reasonable_adjustments_recorded: String,
    pub health_passport: String,
    #[validate(length(max = TEXT_MAX))]
    pub consent_capacity_note: String,
    pub weight_bmi_status: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub bmi: Option<f64>,
    pub blood_pressure_status: String,
    pub epilepsy_status: String,
    pub constipation_status: String,
    pub dysphagia_status: String,
    pub continence_status: String,
    pub mobility_falls_status: String,
    pub dental_status: String,
    pub vision_status: String,
    pub hearing_status: String,
    pub foot_health_status: String,
    pub skin_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub physical_health_actions: String,
    pub cancer_screening_status: String,
    pub other_screening_status: String,
    pub immunisation_status: String,
    pub medication_reconciled: String,
    pub psychotropic_prescribed: String,
    #[validate(length(max = TEXT_MAX))]
    pub psychotropic_indication: String,
    #[validate(custom(function = "plausible_date"))]
    pub psychotropic_last_reviewed: Option<Date>,
    pub stomp_discussed: String,
    #[validate(length(max = TEXT_MAX))]
    pub medication_side_effects: String,
    pub mental_health_status: String,
    pub behaviour_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub behaviour_triggers: String,
    pub syndrome_specific_status: String,
    pub carer_needs_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub social_circumstances: String,
    pub health_action_plan_produced: String,
    pub health_action_plan_shared: String,
    #[validate(length(max = TEXT_MAX))]
    pub health_action_plan_actions: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO learning_disability_annual_health_checks (patient_id, clinician_id, \
            clinician_name, clinician_role, checked_on, practice_name, \
            easy_read_invitation_sent, pre_check_done, person_identifier, age_band, sex, \
            ld_register_status, main_carer, communication_needs, \
            reasonable_adjustments_recorded, health_passport, consent_capacity_note, \
            weight_bmi_status, bmi, blood_pressure_status, epilepsy_status, \
            constipation_status, dysphagia_status, continence_status, mobility_falls_status, \
            dental_status, vision_status, hearing_status, foot_health_status, skin_status, \
            physical_health_actions, cancer_screening_status, other_screening_status, \
            immunisation_status, medication_reconciled, psychotropic_prescribed, \
            psychotropic_indication, psychotropic_last_reviewed, stomp_discussed, \
            medication_side_effects, mental_health_status, behaviour_status, \
            behaviour_triggers, syndrome_specific_status, carer_needs_status, \
            social_circumstances, health_action_plan_produced, health_action_plan_shared, \
            health_action_plan_actions, clinician_note) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, \
            $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, \
            $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.checked_on)
        .bind(&self.practice_name)
        .bind(&self.easy_read_invitation_sent)
        .bind(&self.pre_check_done)
        .bind(&self.person_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.ld_register_status)
        .bind(&self.main_carer)
        .bind(&self.communication_needs)
        .bind(&self.reasonable_adjustments_recorded)
        .bind(&self.health_passport)
        .bind(&self.consent_capacity_note)
        .bind(&self.weight_bmi_status)
        .bind(self.bmi)
        .bind(&self.blood_pressure_status)
        .bind(&self.epilepsy_status)
        .bind(&self.constipation_status)
        .bind(&self.dysphagia_status)
        .bind(&self.continence_status)
        .bind(&self.mobility_falls_status)
        .bind(&self.dental_status)
        .bind(&self.vision_status)
        .bind(&self.hearing_status)
        .bind(&self.foot_health_status)
        .bind(&self.skin_status)
        .bind(&self.physical_health_actions)
        .bind(&self.cancer_screening_status)
        .bind(&self.other_screening_status)
        .bind(&self.immunisation_status)
        .bind(&self.medication_reconciled)
        .bind(&self.psychotropic_prescribed)
        .bind(&self.psychotropic_indication)
        .bind(self.psychotropic_last_reviewed)
        .bind(&self.stomp_discussed)
        .bind(&self.medication_side_effects)
        .bind(&self.mental_health_status)
        .bind(&self.behaviour_status)
        .bind(&self.behaviour_triggers)
        .bind(&self.syndrome_specific_status)
        .bind(&self.carer_needs_status)
        .bind(&self.social_circumstances)
        .bind(&self.health_action_plan_produced)
        .bind(&self.health_action_plan_shared)
        .bind(&self.health_action_plan_actions)
        .bind(&self.clinician_note)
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
            "UPDATE learning_disability_annual_health_checks SET patient_id = $2, \
            clinician_id = $3, clinician_name = $4, clinician_role = $5, checked_on = \
            $6, practice_name = $7, easy_read_invitation_sent = $8, pre_check_done = $9, \
            person_identifier = $10, age_band = $11, sex = $12, ld_register_status = \
            $13, main_carer = $14, communication_needs = $15, \
            reasonable_adjustments_recorded = $16, health_passport = $17, \
            consent_capacity_note = $18, weight_bmi_status = $19, bmi = $20, \
            blood_pressure_status = $21, epilepsy_status = $22, constipation_status = \
            $23, dysphagia_status = $24, continence_status = $25, mobility_falls_status \
            = $26, dental_status = $27, vision_status = $28, hearing_status = $29, \
            foot_health_status = $30, skin_status = $31, physical_health_actions = $32, \
            cancer_screening_status = $33, other_screening_status = $34, \
            immunisation_status = $35, medication_reconciled = $36, \
            psychotropic_prescribed = $37, psychotropic_indication = $38, \
            psychotropic_last_reviewed = $39, stomp_discussed = $40, \
            medication_side_effects = $41, mental_health_status = $42, behaviour_status \
            = $43, behaviour_triggers = $44, syndrome_specific_status = $45, \
            carer_needs_status = $46, social_circumstances = $47, \
            health_action_plan_produced = $48, health_action_plan_shared = $49, \
            health_action_plan_actions = $50, clinician_note = $51, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($52::timestamptz IS NULL OR updated_at = $52) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.checked_on)
        .bind(&self.practice_name)
        .bind(&self.easy_read_invitation_sent)
        .bind(&self.pre_check_done)
        .bind(&self.person_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.ld_register_status)
        .bind(&self.main_carer)
        .bind(&self.communication_needs)
        .bind(&self.reasonable_adjustments_recorded)
        .bind(&self.health_passport)
        .bind(&self.consent_capacity_note)
        .bind(&self.weight_bmi_status)
        .bind(self.bmi)
        .bind(&self.blood_pressure_status)
        .bind(&self.epilepsy_status)
        .bind(&self.constipation_status)
        .bind(&self.dysphagia_status)
        .bind(&self.continence_status)
        .bind(&self.mobility_falls_status)
        .bind(&self.dental_status)
        .bind(&self.vision_status)
        .bind(&self.hearing_status)
        .bind(&self.foot_health_status)
        .bind(&self.skin_status)
        .bind(&self.physical_health_actions)
        .bind(&self.cancer_screening_status)
        .bind(&self.other_screening_status)
        .bind(&self.immunisation_status)
        .bind(&self.medication_reconciled)
        .bind(&self.psychotropic_prescribed)
        .bind(&self.psychotropic_indication)
        .bind(self.psychotropic_last_reviewed)
        .bind(&self.stomp_discussed)
        .bind(&self.medication_side_effects)
        .bind(&self.mental_health_status)
        .bind(&self.behaviour_status)
        .bind(&self.behaviour_triggers)
        .bind(&self.syndrome_specific_status)
        .bind(&self.carer_needs_status)
        .bind(&self.social_circumstances)
        .bind(&self.health_action_plan_produced)
        .bind(&self.health_action_plan_shared)
        .bind(&self.health_action_plan_actions)
        .bind(&self.clinician_note)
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
    pub checked_on: PatchNullable<Date>,
    #[serde(default)]
    pub practice_name: PatchValue<String>,
    #[serde(default)]
    pub easy_read_invitation_sent: PatchValue<String>,
    #[serde(default)]
    pub pre_check_done: PatchValue<String>,
    #[serde(default)]
    pub person_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub ld_register_status: PatchValue<String>,
    #[serde(default)]
    pub main_carer: PatchValue<String>,
    #[serde(default)]
    pub communication_needs: PatchValue<String>,
    #[serde(default)]
    pub reasonable_adjustments_recorded: PatchValue<String>,
    #[serde(default)]
    pub health_passport: PatchValue<String>,
    #[serde(default)]
    pub consent_capacity_note: PatchValue<String>,
    #[serde(default)]
    pub weight_bmi_status: PatchValue<String>,
    #[serde(default)]
    pub bmi: PatchNullable<f64>,
    #[serde(default)]
    pub blood_pressure_status: PatchValue<String>,
    #[serde(default)]
    pub epilepsy_status: PatchValue<String>,
    #[serde(default)]
    pub constipation_status: PatchValue<String>,
    #[serde(default)]
    pub dysphagia_status: PatchValue<String>,
    #[serde(default)]
    pub continence_status: PatchValue<String>,
    #[serde(default)]
    pub mobility_falls_status: PatchValue<String>,
    #[serde(default)]
    pub dental_status: PatchValue<String>,
    #[serde(default)]
    pub vision_status: PatchValue<String>,
    #[serde(default)]
    pub hearing_status: PatchValue<String>,
    #[serde(default)]
    pub foot_health_status: PatchValue<String>,
    #[serde(default)]
    pub skin_status: PatchValue<String>,
    #[serde(default)]
    pub physical_health_actions: PatchValue<String>,
    #[serde(default)]
    pub cancer_screening_status: PatchValue<String>,
    #[serde(default)]
    pub other_screening_status: PatchValue<String>,
    #[serde(default)]
    pub immunisation_status: PatchValue<String>,
    #[serde(default)]
    pub medication_reconciled: PatchValue<String>,
    #[serde(default)]
    pub psychotropic_prescribed: PatchValue<String>,
    #[serde(default)]
    pub psychotropic_indication: PatchValue<String>,
    #[serde(default)]
    pub psychotropic_last_reviewed: PatchNullable<Date>,
    #[serde(default)]
    pub stomp_discussed: PatchValue<String>,
    #[serde(default)]
    pub medication_side_effects: PatchValue<String>,
    #[serde(default)]
    pub mental_health_status: PatchValue<String>,
    #[serde(default)]
    pub behaviour_status: PatchValue<String>,
    #[serde(default)]
    pub behaviour_triggers: PatchValue<String>,
    #[serde(default)]
    pub syndrome_specific_status: PatchValue<String>,
    #[serde(default)]
    pub carer_needs_status: PatchValue<String>,
    #[serde(default)]
    pub social_circumstances: PatchValue<String>,
    #[serde(default)]
    pub health_action_plan_produced: PatchValue<String>,
    #[serde(default)]
    pub health_action_plan_shared: PatchValue<String>,
    #[serde(default)]
    pub health_action_plan_actions: PatchValue<String>,
    #[serde(default)]
    pub clinician_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            checked_on: self.checked_on.apply(current.checked_on),
            practice_name: self.practice_name.apply(current.practice_name),
            easy_read_invitation_sent: self.easy_read_invitation_sent.apply(current.easy_read_invitation_sent),
            pre_check_done: self.pre_check_done.apply(current.pre_check_done),
            person_identifier: self.person_identifier.apply(current.person_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            ld_register_status: self.ld_register_status.apply(current.ld_register_status),
            main_carer: self.main_carer.apply(current.main_carer),
            communication_needs: self.communication_needs.apply(current.communication_needs),
            reasonable_adjustments_recorded: self.reasonable_adjustments_recorded.apply(current.reasonable_adjustments_recorded),
            health_passport: self.health_passport.apply(current.health_passport),
            consent_capacity_note: self.consent_capacity_note.apply(current.consent_capacity_note),
            weight_bmi_status: self.weight_bmi_status.apply(current.weight_bmi_status),
            bmi: self.bmi.apply(current.bmi),
            blood_pressure_status: self.blood_pressure_status.apply(current.blood_pressure_status),
            epilepsy_status: self.epilepsy_status.apply(current.epilepsy_status),
            constipation_status: self.constipation_status.apply(current.constipation_status),
            dysphagia_status: self.dysphagia_status.apply(current.dysphagia_status),
            continence_status: self.continence_status.apply(current.continence_status),
            mobility_falls_status: self.mobility_falls_status.apply(current.mobility_falls_status),
            dental_status: self.dental_status.apply(current.dental_status),
            vision_status: self.vision_status.apply(current.vision_status),
            hearing_status: self.hearing_status.apply(current.hearing_status),
            foot_health_status: self.foot_health_status.apply(current.foot_health_status),
            skin_status: self.skin_status.apply(current.skin_status),
            physical_health_actions: self.physical_health_actions.apply(current.physical_health_actions),
            cancer_screening_status: self.cancer_screening_status.apply(current.cancer_screening_status),
            other_screening_status: self.other_screening_status.apply(current.other_screening_status),
            immunisation_status: self.immunisation_status.apply(current.immunisation_status),
            medication_reconciled: self.medication_reconciled.apply(current.medication_reconciled),
            psychotropic_prescribed: self.psychotropic_prescribed.apply(current.psychotropic_prescribed),
            psychotropic_indication: self.psychotropic_indication.apply(current.psychotropic_indication),
            psychotropic_last_reviewed: self.psychotropic_last_reviewed.apply(current.psychotropic_last_reviewed),
            stomp_discussed: self.stomp_discussed.apply(current.stomp_discussed),
            medication_side_effects: self.medication_side_effects.apply(current.medication_side_effects),
            mental_health_status: self.mental_health_status.apply(current.mental_health_status),
            behaviour_status: self.behaviour_status.apply(current.behaviour_status),
            behaviour_triggers: self.behaviour_triggers.apply(current.behaviour_triggers),
            syndrome_specific_status: self.syndrome_specific_status.apply(current.syndrome_specific_status),
            carer_needs_status: self.carer_needs_status.apply(current.carer_needs_status),
            social_circumstances: self.social_circumstances.apply(current.social_circumstances),
            health_action_plan_produced: self.health_action_plan_produced.apply(current.health_action_plan_produced),
            health_action_plan_shared: self.health_action_plan_shared.apply(current.health_action_plan_shared),
            health_action_plan_actions: self.health_action_plan_actions.apply(current.health_action_plan_actions),
            clinician_note: self.clinician_note.apply(current.clinician_note),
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
        .prefix("api/learning-disability-annual-health-check/learning_disability_annual_health_checks/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
