#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::dexa_bone_density_test_requests::Model;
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
    pub scan_region: String,
    pub primary_indication: String,
    pub clinical_question: String,
    pub relevant_history: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub frax_major_fracture_percent: Option<f64>,
    pub previous_fragility_fracture: bool,
    pub long_term_steroids: bool,
    pub menopause_status: String,
    pub parental_hip_fracture: bool,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_kg: Option<f64>,
    pub previous_dexa: String,
    #[validate(custom(function = "plausible_date"))]
    pub previous_dexa_date: Option<Date>,
    pub urgency: String,
    pub supervising_consultant: String,
    pub requester_contact: String,
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO dexa_bone_density_test_requests (patient_id, clinician_id, \
            status, site_name, setting, referral_date, requested_by_date, scan_region, \
            primary_indication, clinical_question, relevant_history, \
            frax_major_fracture_percent, previous_fragility_fracture, \
            long_term_steroids, menopause_status, parental_hip_fracture, weight_kg, \
            previous_dexa, previous_dexa_date, urgency, supervising_consultant, \
            requester_contact, notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.scan_region)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.frax_major_fracture_percent)
        .bind(self.previous_fragility_fracture)
        .bind(self.long_term_steroids)
        .bind(&self.menopause_status)
        .bind(self.parental_hip_fracture)
        .bind(self.weight_kg)
        .bind(&self.previous_dexa)
        .bind(self.previous_dexa_date)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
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
            "UPDATE dexa_bone_density_test_requests SET patient_id = $2, clinician_id = \
            $3, status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, scan_region = $9, primary_indication = $10, \
            clinical_question = $11, relevant_history = $12, frax_major_fracture_percent \
            = $13, previous_fragility_fracture = $14, long_term_steroids = $15, \
            menopause_status = $16, parental_hip_fracture = $17, weight_kg = $18, \
            previous_dexa = $19, previous_dexa_date = $20, urgency = $21, \
            supervising_consultant = $22, requester_contact = $23, notes = $24, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($25::timestamptz IS NULL OR updated_at = $25) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.scan_region)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.frax_major_fracture_percent)
        .bind(self.previous_fragility_fracture)
        .bind(self.long_term_steroids)
        .bind(&self.menopause_status)
        .bind(self.parental_hip_fracture)
        .bind(self.weight_kg)
        .bind(&self.previous_dexa)
        .bind(self.previous_dexa_date)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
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
    pub scan_region: PatchValue<String>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_question: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub frax_major_fracture_percent: PatchNullable<f64>,
    #[serde(default)]
    pub previous_fragility_fracture: PatchValue<bool>,
    #[serde(default)]
    pub long_term_steroids: PatchValue<bool>,
    #[serde(default)]
    pub menopause_status: PatchValue<String>,
    #[serde(default)]
    pub parental_hip_fracture: PatchValue<bool>,
    #[serde(default)]
    pub weight_kg: PatchNullable<f64>,
    #[serde(default)]
    pub previous_dexa: PatchValue<String>,
    #[serde(default)]
    pub previous_dexa_date: PatchNullable<Date>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub supervising_consultant: PatchValue<String>,
    #[serde(default)]
    pub requester_contact: PatchValue<String>,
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
            scan_region: self.scan_region.apply(current.scan_region),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            frax_major_fracture_percent: self.frax_major_fracture_percent.apply(current.frax_major_fracture_percent),
            previous_fragility_fracture: self.previous_fragility_fracture.apply(current.previous_fragility_fracture),
            long_term_steroids: self.long_term_steroids.apply(current.long_term_steroids),
            menopause_status: self.menopause_status.apply(current.menopause_status),
            parental_hip_fracture: self.parental_hip_fracture.apply(current.parental_hip_fracture),
            weight_kg: self.weight_kg.apply(current.weight_kg),
            previous_dexa: self.previous_dexa.apply(current.previous_dexa),
            previous_dexa_date: self.previous_dexa_date.apply(current.previous_dexa_date),
            urgency: self.urgency.apply(current.urgency),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            requester_contact: self.requester_contact.apply(current.requester_contact),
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
        .prefix("api/dexa-bone-density-test-request/dexa_bone_density_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
