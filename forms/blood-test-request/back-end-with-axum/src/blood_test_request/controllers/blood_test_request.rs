#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::blood_test_requests::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub status: String,
    pub site_name: String,
    pub setting: String,
    #[validate(custom(function = "plausible_date"))]
    pub referral_date: Option<Date>,
    pub full_blood_count: bool,
    pub urea_electrolytes: bool,
    pub liver_function: bool,
    pub thyroid_function: bool,
    pub hba1c: bool,
    pub lipid_profile: bool,
    pub c_reactive_protein: bool,
    pub coagulation_screen: bool,
    pub bone_profile: bool,
    pub ferritin_iron: bool,
    pub vitamin_b12_folate: bool,
    pub vitamin_d: bool,
    pub hba1c_monitoring: bool,
    pub glucose: bool,
    pub inr: bool,
    pub blood_culture: bool,
    pub group_and_save: bool,
    pub crossmatch: bool,
    pub troponin: bool,
    pub d_dimer: bool,
    pub amylase_lipase: bool,
    pub primary_indication: String,
    pub clinical_details: String,
    pub relevant_medications: String,
    pub fasting_required: bool,
    pub fasting_status: String,
    pub specimen_collected: String,
    pub collection_datetime: Option<DateTimeWithTimeZone>,
    pub known_blood_borne_virus: bool,
    pub difficult_venous_access: bool,
    pub urgency: String,
    pub supervising_consultant: String,
    pub requester_contact: String,
    pub notes: String,
    #[serde(default)]
    pub screen_complete: Option<bool>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO blood_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, full_blood_count, urea_electrolytes, \
            liver_function, thyroid_function, hba1c, lipid_profile, c_reactive_protein, \
            coagulation_screen, bone_profile, ferritin_iron, vitamin_b12_folate, \
            vitamin_d, hba1c_monitoring, glucose, inr, blood_culture, group_and_save, \
            crossmatch, troponin, d_dimer, amylase_lipase, primary_indication, \
            clinical_details, relevant_medications, fasting_required, fasting_status, \
            specimen_collected, collection_datetime, known_blood_borne_virus, \
            difficult_venous_access, urgency, supervising_consultant, requester_contact, \
            notes, screen_complete) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, \
            $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, \
            COALESCE($41, FALSE)) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.full_blood_count)
        .bind(self.urea_electrolytes)
        .bind(self.liver_function)
        .bind(self.thyroid_function)
        .bind(self.hba1c)
        .bind(self.lipid_profile)
        .bind(self.c_reactive_protein)
        .bind(self.coagulation_screen)
        .bind(self.bone_profile)
        .bind(self.ferritin_iron)
        .bind(self.vitamin_b12_folate)
        .bind(self.vitamin_d)
        .bind(self.hba1c_monitoring)
        .bind(self.glucose)
        .bind(self.inr)
        .bind(self.blood_culture)
        .bind(self.group_and_save)
        .bind(self.crossmatch)
        .bind(self.troponin)
        .bind(self.d_dimer)
        .bind(self.amylase_lipase)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(&self.relevant_medications)
        .bind(self.fasting_required)
        .bind(&self.fasting_status)
        .bind(&self.specimen_collected)
        .bind(self.collection_datetime)
        .bind(self.known_blood_borne_virus)
        .bind(self.difficult_venous_access)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(&self.notes)
        .bind(self.screen_complete)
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
            "UPDATE blood_test_requests SET patient_id = $2, clinician_id = $3, status = \
            $4, site_name = $5, setting = $6, referral_date = $7, full_blood_count = $8, \
            urea_electrolytes = $9, liver_function = $10, thyroid_function = $11, hba1c \
            = $12, lipid_profile = $13, c_reactive_protein = $14, coagulation_screen = \
            $15, bone_profile = $16, ferritin_iron = $17, vitamin_b12_folate = $18, \
            vitamin_d = $19, hba1c_monitoring = $20, glucose = $21, inr = $22, \
            blood_culture = $23, group_and_save = $24, crossmatch = $25, troponin = $26, \
            d_dimer = $27, amylase_lipase = $28, primary_indication = $29, \
            clinical_details = $30, relevant_medications = $31, fasting_required = $32, \
            fasting_status = $33, specimen_collected = $34, collection_datetime = $35, \
            known_blood_borne_virus = $36, difficult_venous_access = $37, urgency = $38, \
            supervising_consultant = $39, requester_contact = $40, notes = $41, \
            screen_complete = COALESCE($42, screen_complete), updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($43::timestamptz IS NULL OR updated_at = $43) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.full_blood_count)
        .bind(self.urea_electrolytes)
        .bind(self.liver_function)
        .bind(self.thyroid_function)
        .bind(self.hba1c)
        .bind(self.lipid_profile)
        .bind(self.c_reactive_protein)
        .bind(self.coagulation_screen)
        .bind(self.bone_profile)
        .bind(self.ferritin_iron)
        .bind(self.vitamin_b12_folate)
        .bind(self.vitamin_d)
        .bind(self.hba1c_monitoring)
        .bind(self.glucose)
        .bind(self.inr)
        .bind(self.blood_culture)
        .bind(self.group_and_save)
        .bind(self.crossmatch)
        .bind(self.troponin)
        .bind(self.d_dimer)
        .bind(self.amylase_lipase)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(&self.relevant_medications)
        .bind(self.fasting_required)
        .bind(&self.fasting_status)
        .bind(&self.specimen_collected)
        .bind(self.collection_datetime)
        .bind(self.known_blood_borne_virus)
        .bind(self.difficult_venous_access)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(&self.notes)
        .bind(self.screen_complete)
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
    pub site_name: PatchValue<String>,
    #[serde(default)]
    pub setting: PatchValue<String>,
    #[serde(default)]
    pub referral_date: PatchNullable<Date>,
    #[serde(default)]
    pub full_blood_count: PatchValue<bool>,
    #[serde(default)]
    pub urea_electrolytes: PatchValue<bool>,
    #[serde(default)]
    pub liver_function: PatchValue<bool>,
    #[serde(default)]
    pub thyroid_function: PatchValue<bool>,
    #[serde(default)]
    pub hba1c: PatchValue<bool>,
    #[serde(default)]
    pub lipid_profile: PatchValue<bool>,
    #[serde(default)]
    pub c_reactive_protein: PatchValue<bool>,
    #[serde(default)]
    pub coagulation_screen: PatchValue<bool>,
    #[serde(default)]
    pub bone_profile: PatchValue<bool>,
    #[serde(default)]
    pub ferritin_iron: PatchValue<bool>,
    #[serde(default)]
    pub vitamin_b12_folate: PatchValue<bool>,
    #[serde(default)]
    pub vitamin_d: PatchValue<bool>,
    #[serde(default)]
    pub hba1c_monitoring: PatchValue<bool>,
    #[serde(default)]
    pub glucose: PatchValue<bool>,
    #[serde(default)]
    pub inr: PatchValue<bool>,
    #[serde(default)]
    pub blood_culture: PatchValue<bool>,
    #[serde(default)]
    pub group_and_save: PatchValue<bool>,
    #[serde(default)]
    pub crossmatch: PatchValue<bool>,
    #[serde(default)]
    pub troponin: PatchValue<bool>,
    #[serde(default)]
    pub d_dimer: PatchValue<bool>,
    #[serde(default)]
    pub amylase_lipase: PatchValue<bool>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_details: PatchValue<String>,
    #[serde(default)]
    pub relevant_medications: PatchValue<String>,
    #[serde(default)]
    pub fasting_required: PatchValue<bool>,
    #[serde(default)]
    pub fasting_status: PatchValue<String>,
    #[serde(default)]
    pub specimen_collected: PatchValue<String>,
    #[serde(default)]
    pub collection_datetime: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub known_blood_borne_virus: PatchValue<bool>,
    #[serde(default)]
    pub difficult_venous_access: PatchValue<bool>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub supervising_consultant: PatchValue<String>,
    #[serde(default)]
    pub requester_contact: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
    #[serde(default)]
    pub screen_complete: PatchValue<bool>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            site_name: self.site_name.apply(current.site_name),
            setting: self.setting.apply(current.setting),
            referral_date: self.referral_date.apply(current.referral_date),
            full_blood_count: self.full_blood_count.apply(current.full_blood_count),
            urea_electrolytes: self.urea_electrolytes.apply(current.urea_electrolytes),
            liver_function: self.liver_function.apply(current.liver_function),
            thyroid_function: self.thyroid_function.apply(current.thyroid_function),
            hba1c: self.hba1c.apply(current.hba1c),
            lipid_profile: self.lipid_profile.apply(current.lipid_profile),
            c_reactive_protein: self.c_reactive_protein.apply(current.c_reactive_protein),
            coagulation_screen: self.coagulation_screen.apply(current.coagulation_screen),
            bone_profile: self.bone_profile.apply(current.bone_profile),
            ferritin_iron: self.ferritin_iron.apply(current.ferritin_iron),
            vitamin_b12_folate: self.vitamin_b12_folate.apply(current.vitamin_b12_folate),
            vitamin_d: self.vitamin_d.apply(current.vitamin_d),
            hba1c_monitoring: self.hba1c_monitoring.apply(current.hba1c_monitoring),
            glucose: self.glucose.apply(current.glucose),
            inr: self.inr.apply(current.inr),
            blood_culture: self.blood_culture.apply(current.blood_culture),
            group_and_save: self.group_and_save.apply(current.group_and_save),
            crossmatch: self.crossmatch.apply(current.crossmatch),
            troponin: self.troponin.apply(current.troponin),
            d_dimer: self.d_dimer.apply(current.d_dimer),
            amylase_lipase: self.amylase_lipase.apply(current.amylase_lipase),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_details: self.clinical_details.apply(current.clinical_details),
            relevant_medications: self.relevant_medications.apply(current.relevant_medications),
            fasting_required: self.fasting_required.apply(current.fasting_required),
            fasting_status: self.fasting_status.apply(current.fasting_status),
            specimen_collected: self.specimen_collected.apply(current.specimen_collected),
            collection_datetime: self.collection_datetime.apply(current.collection_datetime),
            known_blood_borne_virus: self.known_blood_borne_virus.apply(current.known_blood_borne_virus),
            difficult_venous_access: self.difficult_venous_access.apply(current.difficult_venous_access),
            urgency: self.urgency.apply(current.urgency),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            requester_contact: self.requester_contact.apply(current.requester_contact),
            notes: self.notes.apply(current.notes),
            screen_complete: Some(self.screen_complete.apply(current.screen_complete)),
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
        .prefix("api/blood-test-request/blood_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
