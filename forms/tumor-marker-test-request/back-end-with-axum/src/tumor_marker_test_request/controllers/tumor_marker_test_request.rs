#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::tumor_marker_test_requests::Model;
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
    pub psa: bool,
    pub ca125: bool,
    pub ca19_9: bool,
    pub carcinoembryonic_antigen_cea: bool,
    pub alpha_fetoprotein_afp: bool,
    pub beta_hcg: bool,
    pub ca15_3: bool,
    pub lactate_dehydrogenase_ldh: bool,
    pub calcitonin: bool,
    pub chromogranin_a: bool,
    pub primary_indication: String,
    pub clinical_details: String,
    pub known_cancer_site: String,
    pub on_treatment: bool,
    #[validate(range(min = -9999999999.99, max = 9999999999.99))]
    pub previous_marker_value: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub previous_marker_date: Option<Date>,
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
            "INSERT INTO tumor_marker_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, psa, ca125, ca19_9, \
            carcinoembryonic_antigen_cea, alpha_fetoprotein_afp, beta_hcg, ca15_3, \
            lactate_dehydrogenase_ldh, calcitonin, chromogranin_a, primary_indication, \
            clinical_details, known_cancer_site, on_treatment, previous_marker_value, \
            previous_marker_date, urgency, supervising_consultant, requester_contact, \
            notes, screen_complete) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, \
            $26, $27, COALESCE($28, FALSE)) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(self.psa)
        .bind(self.ca125)
        .bind(self.ca19_9)
        .bind(self.carcinoembryonic_antigen_cea)
        .bind(self.alpha_fetoprotein_afp)
        .bind(self.beta_hcg)
        .bind(self.ca15_3)
        .bind(self.lactate_dehydrogenase_ldh)
        .bind(self.calcitonin)
        .bind(self.chromogranin_a)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(&self.known_cancer_site)
        .bind(self.on_treatment)
        .bind(self.previous_marker_value)
        .bind(self.previous_marker_date)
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
            "UPDATE tumor_marker_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, psa = $9, ca125 = $10, ca19_9 = $11, \
            carcinoembryonic_antigen_cea = $12, alpha_fetoprotein_afp = $13, beta_hcg = \
            $14, ca15_3 = $15, lactate_dehydrogenase_ldh = $16, calcitonin = $17, \
            chromogranin_a = $18, primary_indication = $19, clinical_details = $20, \
            known_cancer_site = $21, on_treatment = $22, previous_marker_value = $23, \
            previous_marker_date = $24, urgency = $25, supervising_consultant = $26, \
            requester_contact = $27, notes = $28, screen_complete = COALESCE($29, \
            screen_complete), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(self.psa)
        .bind(self.ca125)
        .bind(self.ca19_9)
        .bind(self.carcinoembryonic_antigen_cea)
        .bind(self.alpha_fetoprotein_afp)
        .bind(self.beta_hcg)
        .bind(self.ca15_3)
        .bind(self.lactate_dehydrogenase_ldh)
        .bind(self.calcitonin)
        .bind(self.chromogranin_a)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(&self.known_cancer_site)
        .bind(self.on_treatment)
        .bind(self.previous_marker_value)
        .bind(self.previous_marker_date)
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
    pub requested_by_date: PatchNullable<Date>,
    #[serde(default)]
    pub psa: PatchValue<bool>,
    #[serde(default)]
    pub ca125: PatchValue<bool>,
    #[serde(default)]
    pub ca19_9: PatchValue<bool>,
    #[serde(default)]
    pub carcinoembryonic_antigen_cea: PatchValue<bool>,
    #[serde(default)]
    pub alpha_fetoprotein_afp: PatchValue<bool>,
    #[serde(default)]
    pub beta_hcg: PatchValue<bool>,
    #[serde(default)]
    pub ca15_3: PatchValue<bool>,
    #[serde(default)]
    pub lactate_dehydrogenase_ldh: PatchValue<bool>,
    #[serde(default)]
    pub calcitonin: PatchValue<bool>,
    #[serde(default)]
    pub chromogranin_a: PatchValue<bool>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_details: PatchValue<String>,
    #[serde(default)]
    pub known_cancer_site: PatchValue<String>,
    #[serde(default)]
    pub on_treatment: PatchValue<bool>,
    #[serde(default)]
    pub previous_marker_value: PatchNullable<f64>,
    #[serde(default)]
    pub previous_marker_date: PatchNullable<Date>,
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
            requested_by_date: self.requested_by_date.apply(current.requested_by_date),
            psa: self.psa.apply(current.psa),
            ca125: self.ca125.apply(current.ca125),
            ca19_9: self.ca19_9.apply(current.ca19_9),
            carcinoembryonic_antigen_cea: self.carcinoembryonic_antigen_cea.apply(current.carcinoembryonic_antigen_cea),
            alpha_fetoprotein_afp: self.alpha_fetoprotein_afp.apply(current.alpha_fetoprotein_afp),
            beta_hcg: self.beta_hcg.apply(current.beta_hcg),
            ca15_3: self.ca15_3.apply(current.ca15_3),
            lactate_dehydrogenase_ldh: self.lactate_dehydrogenase_ldh.apply(current.lactate_dehydrogenase_ldh),
            calcitonin: self.calcitonin.apply(current.calcitonin),
            chromogranin_a: self.chromogranin_a.apply(current.chromogranin_a),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_details: self.clinical_details.apply(current.clinical_details),
            known_cancer_site: self.known_cancer_site.apply(current.known_cancer_site),
            on_treatment: self.on_treatment.apply(current.on_treatment),
            previous_marker_value: self.previous_marker_value.apply(current.previous_marker_value),
            previous_marker_date: self.previous_marker_date.apply(current.previous_marker_date),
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
        .prefix("api/tumor-marker-test-request/tumor_marker_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
