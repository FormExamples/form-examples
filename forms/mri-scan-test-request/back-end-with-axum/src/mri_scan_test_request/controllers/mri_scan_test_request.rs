#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::mri_scan_test_requests::Model;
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
    #[validate(custom(function = "plausible_date"))]
    pub requested_by_date: Option<Date>,
    pub body_region: String,
    pub primary_indication: String,
    pub clinical_question: String,
    pub relevant_history: String,
    pub contrast_required: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub egfr: Option<f64>,
    pub previous_gadolinium_reaction: String,
    pub pregnancy_status: String,
    pub pacemaker_or_icd: bool,
    pub cochlear_implant: bool,
    pub aneurysm_clip: bool,
    pub metallic_foreign_body_eye: bool,
    pub shrapnel_or_metal_fragments: bool,
    pub programmable_shunt: bool,
    pub neurostimulator: bool,
    pub metal_implant_or_prosthesis: bool,
    pub insulin_pump: bool,
    pub claustrophobia: bool,
    pub mri_safety_status: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_kg: Option<f64>,
    pub relevant_previous_imaging: String,
    pub urgency: String,
    pub supervising_consultant: String,
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO mri_scan_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, body_region, \
            primary_indication, clinical_question, relevant_history, contrast_required, \
            egfr, previous_gadolinium_reaction, pregnancy_status, pacemaker_or_icd, \
            cochlear_implant, aneurysm_clip, metallic_foreign_body_eye, \
            shrapnel_or_metal_fragments, programmable_shunt, neurostimulator, \
            metal_implant_or_prosthesis, insulin_pump, claustrophobia, \
            mri_safety_status, weight_kg, relevant_previous_imaging, urgency, \
            supervising_consultant, notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, \
            $25, $26, $27, $28, $29, $30, $31) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.body_region)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(&self.contrast_required)
        .bind(self.egfr)
        .bind(&self.previous_gadolinium_reaction)
        .bind(&self.pregnancy_status)
        .bind(self.pacemaker_or_icd)
        .bind(self.cochlear_implant)
        .bind(self.aneurysm_clip)
        .bind(self.metallic_foreign_body_eye)
        .bind(self.shrapnel_or_metal_fragments)
        .bind(self.programmable_shunt)
        .bind(self.neurostimulator)
        .bind(self.metal_implant_or_prosthesis)
        .bind(self.insulin_pump)
        .bind(self.claustrophobia)
        .bind(&self.mri_safety_status)
        .bind(self.weight_kg)
        .bind(&self.relevant_previous_imaging)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.notes)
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
            "UPDATE mri_scan_test_requests SET patient_id = $2, clinician_id = $3, status \
            = $4, site_name = $5, setting = $6, referral_date = $7, requested_by_date = \
            $8, body_region = $9, primary_indication = $10, clinical_question = $11, \
            relevant_history = $12, contrast_required = $13, egfr = $14, \
            previous_gadolinium_reaction = $15, pregnancy_status = $16, pacemaker_or_icd \
            = $17, cochlear_implant = $18, aneurysm_clip = $19, \
            metallic_foreign_body_eye = $20, shrapnel_or_metal_fragments = $21, \
            programmable_shunt = $22, neurostimulator = $23, metal_implant_or_prosthesis \
            = $24, insulin_pump = $25, claustrophobia = $26, mri_safety_status = $27, \
            weight_kg = $28, relevant_previous_imaging = $29, urgency = $30, \
            supervising_consultant = $31, notes = $32, updated_at = now() WHERE id = $1 \
            AND deleted_at IS NULL AND ($33::timestamptz IS NULL OR updated_at = $33) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.body_region)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(&self.contrast_required)
        .bind(self.egfr)
        .bind(&self.previous_gadolinium_reaction)
        .bind(&self.pregnancy_status)
        .bind(self.pacemaker_or_icd)
        .bind(self.cochlear_implant)
        .bind(self.aneurysm_clip)
        .bind(self.metallic_foreign_body_eye)
        .bind(self.shrapnel_or_metal_fragments)
        .bind(self.programmable_shunt)
        .bind(self.neurostimulator)
        .bind(self.metal_implant_or_prosthesis)
        .bind(self.insulin_pump)
        .bind(self.claustrophobia)
        .bind(&self.mri_safety_status)
        .bind(self.weight_kg)
        .bind(&self.relevant_previous_imaging)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.notes)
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
    pub requested_by_date: PatchNullable<Date>,
    #[serde(default)]
    pub body_region: PatchValue<String>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_question: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub contrast_required: PatchValue<String>,
    #[serde(default)]
    pub egfr: PatchNullable<f64>,
    #[serde(default)]
    pub previous_gadolinium_reaction: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_status: PatchValue<String>,
    #[serde(default)]
    pub pacemaker_or_icd: PatchValue<bool>,
    #[serde(default)]
    pub cochlear_implant: PatchValue<bool>,
    #[serde(default)]
    pub aneurysm_clip: PatchValue<bool>,
    #[serde(default)]
    pub metallic_foreign_body_eye: PatchValue<bool>,
    #[serde(default)]
    pub shrapnel_or_metal_fragments: PatchValue<bool>,
    #[serde(default)]
    pub programmable_shunt: PatchValue<bool>,
    #[serde(default)]
    pub neurostimulator: PatchValue<bool>,
    #[serde(default)]
    pub metal_implant_or_prosthesis: PatchValue<bool>,
    #[serde(default)]
    pub insulin_pump: PatchValue<bool>,
    #[serde(default)]
    pub claustrophobia: PatchValue<bool>,
    #[serde(default)]
    pub mri_safety_status: PatchValue<String>,
    #[serde(default)]
    pub weight_kg: PatchNullable<f64>,
    #[serde(default)]
    pub relevant_previous_imaging: PatchValue<String>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub supervising_consultant: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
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
            requested_by_date: self.requested_by_date.apply(current.requested_by_date),
            body_region: self.body_region.apply(current.body_region),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            contrast_required: self.contrast_required.apply(current.contrast_required),
            egfr: self.egfr.apply(current.egfr),
            previous_gadolinium_reaction: self.previous_gadolinium_reaction.apply(current.previous_gadolinium_reaction),
            pregnancy_status: self.pregnancy_status.apply(current.pregnancy_status),
            pacemaker_or_icd: self.pacemaker_or_icd.apply(current.pacemaker_or_icd),
            cochlear_implant: self.cochlear_implant.apply(current.cochlear_implant),
            aneurysm_clip: self.aneurysm_clip.apply(current.aneurysm_clip),
            metallic_foreign_body_eye: self.metallic_foreign_body_eye.apply(current.metallic_foreign_body_eye),
            shrapnel_or_metal_fragments: self.shrapnel_or_metal_fragments.apply(current.shrapnel_or_metal_fragments),
            programmable_shunt: self.programmable_shunt.apply(current.programmable_shunt),
            neurostimulator: self.neurostimulator.apply(current.neurostimulator),
            metal_implant_or_prosthesis: self.metal_implant_or_prosthesis.apply(current.metal_implant_or_prosthesis),
            insulin_pump: self.insulin_pump.apply(current.insulin_pump),
            claustrophobia: self.claustrophobia.apply(current.claustrophobia),
            mri_safety_status: self.mri_safety_status.apply(current.mri_safety_status),
            weight_kg: self.weight_kg.apply(current.weight_kg),
            relevant_previous_imaging: self.relevant_previous_imaging.apply(current.relevant_previous_imaging),
            urgency: self.urgency.apply(current.urgency),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            notes: self.notes.apply(current.notes),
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
        .prefix("api/mri-scan-test-request/mri_scan_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
