#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::anaesthetic_records::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub theatre: String,
    #[validate(custom(function = "plausible_date"))]
    pub operation_date: Option<Date>,
    pub anaesthetist_name: String,
    pub assistant_name: String,
    pub surgeon_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub planned_procedure: String,
    pub urgency: String,
    pub machine_checked: String,
    pub who_sign_in: String,
    pub who_time_out: String,
    pub consent_confirmed: String,
    pub fasting_confirmed: String,
    #[validate(length(max = TEXT_MAX))]
    pub iv_access: String,
    pub allergy_band_checked: String,
    #[validate(length(max = TEXT_MAX))]
    pub documented_allergies: String,
    pub asa_status: String,
    pub asa_emergency_modifier: String,
    pub mallampati_class: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub mouth_opening_cm: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub thyromental_distance_cm: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub dentition: String,
    pub anticipated_difficult_airway: String,
    pub prior_difficult_intubation: String,
    pub airway_technique: String,
    pub device_size: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub tube_depth_cm: Option<f64>,
    pub cuffed: String,
    pub cormack_lehane_grade: Option<i32>,
    pub intubation_attempts: Option<i32>,
    pub capnography_confirmed: String,
    #[validate(length(max = TEXT_MAX))]
    pub monitoring_modalities: String,
    pub anaesthetic_technique: String,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub crystalloid_ml: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub colloid_ml: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub blood_products_ml: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub estimated_blood_loss_ml: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub urine_output_ml: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub cell_salvage_ml: Option<f64>,
    pub regional_technique: String,
    pub regional_level: String,
    pub regional_drug: String,
    #[validate(range(min = -99999.99, max = 99999.99))]
    pub regional_dose_mg: Option<f64>,
    pub block_height: String,
    #[validate(length(max = TEXT_MAX))]
    pub regional_complications: String,
    pub recovery_destination: String,
    #[validate(length(max = TEXT_MAX))]
    pub handover_airway_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub analgesia_plan: String,
    #[validate(length(max = TEXT_MAX))]
    pub antiemetic_plan: String,
    #[validate(length(max = TEXT_MAX))]
    pub oxygen_plan: String,
    #[validate(length(max = TEXT_MAX))]
    pub outstanding_tasks: String,
    pub handover_at: Option<DateTimeWithTimeZone>,
    pub receiving_practitioner: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaesthetist_signature: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO anaesthetic_records (patient_id, clinician_id, theatre, \
            operation_date, anaesthetist_name, assistant_name, surgeon_name, \
            planned_procedure, urgency, machine_checked, who_sign_in, who_time_out, \
            consent_confirmed, fasting_confirmed, iv_access, allergy_band_checked, \
            documented_allergies, asa_status, asa_emergency_modifier, mallampati_class, \
            mouth_opening_cm, thyromental_distance_cm, dentition, \
            anticipated_difficult_airway, prior_difficult_intubation, airway_technique, \
            device_size, tube_depth_cm, cuffed, cormack_lehane_grade, \
            intubation_attempts, capnography_confirmed, monitoring_modalities, \
            anaesthetic_technique, crystalloid_ml, colloid_ml, blood_products_ml, \
            estimated_blood_loss_ml, urine_output_ml, cell_salvage_ml, \
            regional_technique, regional_level, regional_drug, regional_dose_mg, \
            block_height, regional_complications, recovery_destination, \
            handover_airway_status, analgesia_plan, antiemetic_plan, oxygen_plan, \
            outstanding_tasks, handover_at, receiving_practitioner, \
            anaesthetist_signature, signed_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, \
            $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, \
            $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, \
            $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, \
            $54, $55, $56) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.theatre)
        .bind(self.operation_date)
        .bind(&self.anaesthetist_name)
        .bind(&self.assistant_name)
        .bind(&self.surgeon_name)
        .bind(&self.planned_procedure)
        .bind(&self.urgency)
        .bind(&self.machine_checked)
        .bind(&self.who_sign_in)
        .bind(&self.who_time_out)
        .bind(&self.consent_confirmed)
        .bind(&self.fasting_confirmed)
        .bind(&self.iv_access)
        .bind(&self.allergy_band_checked)
        .bind(&self.documented_allergies)
        .bind(&self.asa_status)
        .bind(&self.asa_emergency_modifier)
        .bind(self.mallampati_class)
        .bind(self.mouth_opening_cm)
        .bind(self.thyromental_distance_cm)
        .bind(&self.dentition)
        .bind(&self.anticipated_difficult_airway)
        .bind(&self.prior_difficult_intubation)
        .bind(&self.airway_technique)
        .bind(&self.device_size)
        .bind(self.tube_depth_cm)
        .bind(&self.cuffed)
        .bind(self.cormack_lehane_grade)
        .bind(self.intubation_attempts)
        .bind(&self.capnography_confirmed)
        .bind(&self.monitoring_modalities)
        .bind(&self.anaesthetic_technique)
        .bind(self.crystalloid_ml)
        .bind(self.colloid_ml)
        .bind(self.blood_products_ml)
        .bind(self.estimated_blood_loss_ml)
        .bind(self.urine_output_ml)
        .bind(self.cell_salvage_ml)
        .bind(&self.regional_technique)
        .bind(&self.regional_level)
        .bind(&self.regional_drug)
        .bind(self.regional_dose_mg)
        .bind(&self.block_height)
        .bind(&self.regional_complications)
        .bind(&self.recovery_destination)
        .bind(&self.handover_airway_status)
        .bind(&self.analgesia_plan)
        .bind(&self.antiemetic_plan)
        .bind(&self.oxygen_plan)
        .bind(&self.outstanding_tasks)
        .bind(self.handover_at)
        .bind(&self.receiving_practitioner)
        .bind(&self.anaesthetist_signature)
        .bind(self.signed_at)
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
            "UPDATE anaesthetic_records SET patient_id = $2, clinician_id = $3, theatre = \
            $4, operation_date = $5, anaesthetist_name = $6, assistant_name = $7, \
            surgeon_name = $8, planned_procedure = $9, urgency = $10, machine_checked = \
            $11, who_sign_in = $12, who_time_out = $13, consent_confirmed = $14, \
            fasting_confirmed = $15, iv_access = $16, allergy_band_checked = $17, \
            documented_allergies = $18, asa_status = $19, asa_emergency_modifier = $20, \
            mallampati_class = $21, mouth_opening_cm = $22, thyromental_distance_cm = \
            $23, dentition = $24, anticipated_difficult_airway = $25, \
            prior_difficult_intubation = $26, airway_technique = $27, device_size = $28, \
            tube_depth_cm = $29, cuffed = $30, cormack_lehane_grade = $31, \
            intubation_attempts = $32, capnography_confirmed = $33, \
            monitoring_modalities = $34, anaesthetic_technique = $35, crystalloid_ml = \
            $36, colloid_ml = $37, blood_products_ml = $38, estimated_blood_loss_ml = \
            $39, urine_output_ml = $40, cell_salvage_ml = $41, regional_technique = $42, \
            regional_level = $43, regional_drug = $44, regional_dose_mg = $45, \
            block_height = $46, regional_complications = $47, recovery_destination = \
            $48, handover_airway_status = $49, analgesia_plan = $50, antiemetic_plan = \
            $51, oxygen_plan = $52, outstanding_tasks = $53, handover_at = $54, \
            receiving_practitioner = $55, anaesthetist_signature = $56, signed_at = $57, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($58::timestamptz IS NULL OR updated_at = $58) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.theatre)
        .bind(self.operation_date)
        .bind(&self.anaesthetist_name)
        .bind(&self.assistant_name)
        .bind(&self.surgeon_name)
        .bind(&self.planned_procedure)
        .bind(&self.urgency)
        .bind(&self.machine_checked)
        .bind(&self.who_sign_in)
        .bind(&self.who_time_out)
        .bind(&self.consent_confirmed)
        .bind(&self.fasting_confirmed)
        .bind(&self.iv_access)
        .bind(&self.allergy_band_checked)
        .bind(&self.documented_allergies)
        .bind(&self.asa_status)
        .bind(&self.asa_emergency_modifier)
        .bind(self.mallampati_class)
        .bind(self.mouth_opening_cm)
        .bind(self.thyromental_distance_cm)
        .bind(&self.dentition)
        .bind(&self.anticipated_difficult_airway)
        .bind(&self.prior_difficult_intubation)
        .bind(&self.airway_technique)
        .bind(&self.device_size)
        .bind(self.tube_depth_cm)
        .bind(&self.cuffed)
        .bind(self.cormack_lehane_grade)
        .bind(self.intubation_attempts)
        .bind(&self.capnography_confirmed)
        .bind(&self.monitoring_modalities)
        .bind(&self.anaesthetic_technique)
        .bind(self.crystalloid_ml)
        .bind(self.colloid_ml)
        .bind(self.blood_products_ml)
        .bind(self.estimated_blood_loss_ml)
        .bind(self.urine_output_ml)
        .bind(self.cell_salvage_ml)
        .bind(&self.regional_technique)
        .bind(&self.regional_level)
        .bind(&self.regional_drug)
        .bind(self.regional_dose_mg)
        .bind(&self.block_height)
        .bind(&self.regional_complications)
        .bind(&self.recovery_destination)
        .bind(&self.handover_airway_status)
        .bind(&self.analgesia_plan)
        .bind(&self.antiemetic_plan)
        .bind(&self.oxygen_plan)
        .bind(&self.outstanding_tasks)
        .bind(self.handover_at)
        .bind(&self.receiving_practitioner)
        .bind(&self.anaesthetist_signature)
        .bind(self.signed_at)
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
    pub theatre: PatchValue<String>,
    #[serde(default)]
    pub operation_date: PatchNullable<Date>,
    #[serde(default)]
    pub anaesthetist_name: PatchValue<String>,
    #[serde(default)]
    pub assistant_name: PatchValue<String>,
    #[serde(default)]
    pub surgeon_name: PatchValue<String>,
    #[serde(default)]
    pub planned_procedure: PatchValue<String>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub machine_checked: PatchValue<String>,
    #[serde(default)]
    pub who_sign_in: PatchValue<String>,
    #[serde(default)]
    pub who_time_out: PatchValue<String>,
    #[serde(default)]
    pub consent_confirmed: PatchValue<String>,
    #[serde(default)]
    pub fasting_confirmed: PatchValue<String>,
    #[serde(default)]
    pub iv_access: PatchValue<String>,
    #[serde(default)]
    pub allergy_band_checked: PatchValue<String>,
    #[serde(default)]
    pub documented_allergies: PatchValue<String>,
    #[serde(default)]
    pub asa_status: PatchValue<String>,
    #[serde(default)]
    pub asa_emergency_modifier: PatchValue<String>,
    #[serde(default)]
    pub mallampati_class: PatchNullable<i32>,
    #[serde(default)]
    pub mouth_opening_cm: PatchNullable<f64>,
    #[serde(default)]
    pub thyromental_distance_cm: PatchNullable<f64>,
    #[serde(default)]
    pub dentition: PatchValue<String>,
    #[serde(default)]
    pub anticipated_difficult_airway: PatchValue<String>,
    #[serde(default)]
    pub prior_difficult_intubation: PatchValue<String>,
    #[serde(default)]
    pub airway_technique: PatchValue<String>,
    #[serde(default)]
    pub device_size: PatchValue<String>,
    #[serde(default)]
    pub tube_depth_cm: PatchNullable<f64>,
    #[serde(default)]
    pub cuffed: PatchValue<String>,
    #[serde(default)]
    pub cormack_lehane_grade: PatchNullable<i32>,
    #[serde(default)]
    pub intubation_attempts: PatchNullable<i32>,
    #[serde(default)]
    pub capnography_confirmed: PatchValue<String>,
    #[serde(default)]
    pub monitoring_modalities: PatchValue<String>,
    #[serde(default)]
    pub anaesthetic_technique: PatchValue<String>,
    #[serde(default)]
    pub crystalloid_ml: PatchNullable<f64>,
    #[serde(default)]
    pub colloid_ml: PatchNullable<f64>,
    #[serde(default)]
    pub blood_products_ml: PatchNullable<f64>,
    #[serde(default)]
    pub estimated_blood_loss_ml: PatchNullable<f64>,
    #[serde(default)]
    pub urine_output_ml: PatchNullable<f64>,
    #[serde(default)]
    pub cell_salvage_ml: PatchNullable<f64>,
    #[serde(default)]
    pub regional_technique: PatchValue<String>,
    #[serde(default)]
    pub regional_level: PatchValue<String>,
    #[serde(default)]
    pub regional_drug: PatchValue<String>,
    #[serde(default)]
    pub regional_dose_mg: PatchNullable<f64>,
    #[serde(default)]
    pub block_height: PatchValue<String>,
    #[serde(default)]
    pub regional_complications: PatchValue<String>,
    #[serde(default)]
    pub recovery_destination: PatchValue<String>,
    #[serde(default)]
    pub handover_airway_status: PatchValue<String>,
    #[serde(default)]
    pub analgesia_plan: PatchValue<String>,
    #[serde(default)]
    pub antiemetic_plan: PatchValue<String>,
    #[serde(default)]
    pub oxygen_plan: PatchValue<String>,
    #[serde(default)]
    pub outstanding_tasks: PatchValue<String>,
    #[serde(default)]
    pub handover_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub receiving_practitioner: PatchValue<String>,
    #[serde(default)]
    pub anaesthetist_signature: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            theatre: self.theatre.apply(current.theatre),
            operation_date: self.operation_date.apply(current.operation_date),
            anaesthetist_name: self.anaesthetist_name.apply(current.anaesthetist_name),
            assistant_name: self.assistant_name.apply(current.assistant_name),
            surgeon_name: self.surgeon_name.apply(current.surgeon_name),
            planned_procedure: self.planned_procedure.apply(current.planned_procedure),
            urgency: self.urgency.apply(current.urgency),
            machine_checked: self.machine_checked.apply(current.machine_checked),
            who_sign_in: self.who_sign_in.apply(current.who_sign_in),
            who_time_out: self.who_time_out.apply(current.who_time_out),
            consent_confirmed: self.consent_confirmed.apply(current.consent_confirmed),
            fasting_confirmed: self.fasting_confirmed.apply(current.fasting_confirmed),
            iv_access: self.iv_access.apply(current.iv_access),
            allergy_band_checked: self.allergy_band_checked.apply(current.allergy_band_checked),
            documented_allergies: self.documented_allergies.apply(current.documented_allergies),
            asa_status: self.asa_status.apply(current.asa_status),
            asa_emergency_modifier: self.asa_emergency_modifier.apply(current.asa_emergency_modifier),
            mallampati_class: self.mallampati_class.apply(current.mallampati_class),
            mouth_opening_cm: self.mouth_opening_cm.apply(current.mouth_opening_cm),
            thyromental_distance_cm: self.thyromental_distance_cm.apply(current.thyromental_distance_cm),
            dentition: self.dentition.apply(current.dentition),
            anticipated_difficult_airway: self.anticipated_difficult_airway.apply(current.anticipated_difficult_airway),
            prior_difficult_intubation: self.prior_difficult_intubation.apply(current.prior_difficult_intubation),
            airway_technique: self.airway_technique.apply(current.airway_technique),
            device_size: self.device_size.apply(current.device_size),
            tube_depth_cm: self.tube_depth_cm.apply(current.tube_depth_cm),
            cuffed: self.cuffed.apply(current.cuffed),
            cormack_lehane_grade: self.cormack_lehane_grade.apply(current.cormack_lehane_grade),
            intubation_attempts: self.intubation_attempts.apply(current.intubation_attempts),
            capnography_confirmed: self.capnography_confirmed.apply(current.capnography_confirmed),
            monitoring_modalities: self.monitoring_modalities.apply(current.monitoring_modalities),
            anaesthetic_technique: self.anaesthetic_technique.apply(current.anaesthetic_technique),
            crystalloid_ml: self.crystalloid_ml.apply(current.crystalloid_ml),
            colloid_ml: self.colloid_ml.apply(current.colloid_ml),
            blood_products_ml: self.blood_products_ml.apply(current.blood_products_ml),
            estimated_blood_loss_ml: self.estimated_blood_loss_ml.apply(current.estimated_blood_loss_ml),
            urine_output_ml: self.urine_output_ml.apply(current.urine_output_ml),
            cell_salvage_ml: self.cell_salvage_ml.apply(current.cell_salvage_ml),
            regional_technique: self.regional_technique.apply(current.regional_technique),
            regional_level: self.regional_level.apply(current.regional_level),
            regional_drug: self.regional_drug.apply(current.regional_drug),
            regional_dose_mg: self.regional_dose_mg.apply(current.regional_dose_mg),
            block_height: self.block_height.apply(current.block_height),
            regional_complications: self.regional_complications.apply(current.regional_complications),
            recovery_destination: self.recovery_destination.apply(current.recovery_destination),
            handover_airway_status: self.handover_airway_status.apply(current.handover_airway_status),
            analgesia_plan: self.analgesia_plan.apply(current.analgesia_plan),
            antiemetic_plan: self.antiemetic_plan.apply(current.antiemetic_plan),
            oxygen_plan: self.oxygen_plan.apply(current.oxygen_plan),
            outstanding_tasks: self.outstanding_tasks.apply(current.outstanding_tasks),
            handover_at: self.handover_at.apply(current.handover_at),
            receiving_practitioner: self.receiving_practitioner.apply(current.receiving_practitioner),
            anaesthetist_signature: self.anaesthetist_signature.apply(current.anaesthetist_signature),
            signed_at: self.signed_at.apply(current.signed_at),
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
        .prefix("api/anaesthetic-record/anaesthetic_records/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
