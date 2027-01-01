#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::abdominal_aortic_aneurysm_screenings::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub technician_name: String,
    pub technician_role: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinic_site: String,
    pub scanned_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub device_identifier: String,
    pub patient_identifier: String,
    pub age: Option<i32>,
    pub sex: String,
    pub eligibility_route: String,
    pub scan_type: String,
    pub consent_given: String,
    pub leaflet_provided: String,
    #[validate(length(max = TEXT_MAX))]
    pub consent_note: String,
    pub aorta_visualised: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub max_aortic_diameter_cm: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub prior_max_diameter_cm: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub prior_scan_date: Option<Date>,
    pub symptomatic: String,
    #[validate(length(max = TEXT_MAX))]
    pub incidental_findings: String,
    #[validate(length(max = TEXT_MAX))]
    pub result_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO abdominal_aortic_aneurysm_screenings (patient_id, clinician_id, \
            technician_name, technician_role, clinic_site, scanned_at, device_identifier, \
            patient_identifier, age, sex, eligibility_route, scan_type, consent_given, \
            leaflet_provided, consent_note, aorta_visualised, max_aortic_diameter_cm, \
            prior_max_diameter_cm, prior_scan_date, symptomatic, incidental_findings, \
            result_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, \
            $15, $16, $17, $18, $19, $20, $21, $22) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.technician_name)
        .bind(&self.technician_role)
        .bind(&self.clinic_site)
        .bind(self.scanned_at)
        .bind(&self.device_identifier)
        .bind(&self.patient_identifier)
        .bind(self.age)
        .bind(&self.sex)
        .bind(&self.eligibility_route)
        .bind(&self.scan_type)
        .bind(&self.consent_given)
        .bind(&self.leaflet_provided)
        .bind(&self.consent_note)
        .bind(&self.aorta_visualised)
        .bind(self.max_aortic_diameter_cm)
        .bind(self.prior_max_diameter_cm)
        .bind(self.prior_scan_date)
        .bind(&self.symptomatic)
        .bind(&self.incidental_findings)
        .bind(&self.result_note)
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
            "UPDATE abdominal_aortic_aneurysm_screenings SET patient_id = $2, \
            clinician_id = $3, technician_name = $4, technician_role = $5, clinic_site = \
            $6, scanned_at = $7, device_identifier = $8, patient_identifier = $9, age = \
            $10, sex = $11, eligibility_route = $12, scan_type = $13, consent_given = \
            $14, leaflet_provided = $15, consent_note = $16, aorta_visualised = $17, \
            max_aortic_diameter_cm = $18, prior_max_diameter_cm = $19, prior_scan_date = \
            $20, symptomatic = $21, incidental_findings = $22, result_note = $23, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($24::timestamptz IS NULL OR updated_at = $24) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.technician_name)
        .bind(&self.technician_role)
        .bind(&self.clinic_site)
        .bind(self.scanned_at)
        .bind(&self.device_identifier)
        .bind(&self.patient_identifier)
        .bind(self.age)
        .bind(&self.sex)
        .bind(&self.eligibility_route)
        .bind(&self.scan_type)
        .bind(&self.consent_given)
        .bind(&self.leaflet_provided)
        .bind(&self.consent_note)
        .bind(&self.aorta_visualised)
        .bind(self.max_aortic_diameter_cm)
        .bind(self.prior_max_diameter_cm)
        .bind(self.prior_scan_date)
        .bind(&self.symptomatic)
        .bind(&self.incidental_findings)
        .bind(&self.result_note)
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
    pub technician_name: PatchValue<String>,
    #[serde(default)]
    pub technician_role: PatchValue<String>,
    #[serde(default)]
    pub clinic_site: PatchValue<String>,
    #[serde(default)]
    pub scanned_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub device_identifier: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age: PatchNullable<i32>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub eligibility_route: PatchValue<String>,
    #[serde(default)]
    pub scan_type: PatchValue<String>,
    #[serde(default)]
    pub consent_given: PatchValue<String>,
    #[serde(default)]
    pub leaflet_provided: PatchValue<String>,
    #[serde(default)]
    pub consent_note: PatchValue<String>,
    #[serde(default)]
    pub aorta_visualised: PatchValue<String>,
    #[serde(default)]
    pub max_aortic_diameter_cm: PatchNullable<f64>,
    #[serde(default)]
    pub prior_max_diameter_cm: PatchNullable<f64>,
    #[serde(default)]
    pub prior_scan_date: PatchNullable<Date>,
    #[serde(default)]
    pub symptomatic: PatchValue<String>,
    #[serde(default)]
    pub incidental_findings: PatchValue<String>,
    #[serde(default)]
    pub result_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            technician_name: self.technician_name.apply(current.technician_name),
            technician_role: self.technician_role.apply(current.technician_role),
            clinic_site: self.clinic_site.apply(current.clinic_site),
            scanned_at: self.scanned_at.apply(current.scanned_at),
            device_identifier: self.device_identifier.apply(current.device_identifier),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age: self.age.apply(current.age),
            sex: self.sex.apply(current.sex),
            eligibility_route: self.eligibility_route.apply(current.eligibility_route),
            scan_type: self.scan_type.apply(current.scan_type),
            consent_given: self.consent_given.apply(current.consent_given),
            leaflet_provided: self.leaflet_provided.apply(current.leaflet_provided),
            consent_note: self.consent_note.apply(current.consent_note),
            aorta_visualised: self.aorta_visualised.apply(current.aorta_visualised),
            max_aortic_diameter_cm: self.max_aortic_diameter_cm.apply(current.max_aortic_diameter_cm),
            prior_max_diameter_cm: self.prior_max_diameter_cm.apply(current.prior_max_diameter_cm),
            prior_scan_date: self.prior_scan_date.apply(current.prior_scan_date),
            symptomatic: self.symptomatic.apply(current.symptomatic),
            incidental_findings: self.incidental_findings.apply(current.incidental_findings),
            result_note: self.result_note.apply(current.result_note),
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
        .prefix("api/abdominal-aortic-aneurysm-screening/abdominal_aortic_aneurysm_screenings/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
