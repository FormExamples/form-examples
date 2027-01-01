#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_kingdom_council_tax_discount_applications::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub applicant_id: Uuid,
    pub billing_authority_id: Option<Uuid>,
    #[serde(default)]
    pub claim_type: String,
    #[serde(default)]
    pub account_reference: String,
    #[validate(custom(function = "plausible_date"))]
    pub application_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub effective_date: Option<Date>,
    #[serde(default)]
    pub applicant_status: String,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub property_address_as_full_text: String,
    #[serde(default)]
    pub property_postcode: String,
    #[serde(default)]
    pub council_tax_band: String,
    #[serde(default)]
    pub main_residence: String,
    #[serde(default)]
    pub liable_role: String,
    #[serde(default)]
    pub other_occupants: String,
    #[serde(default)]
    pub smi_certificate: String,
    #[serde(default)]
    pub qualifying_benefit: String,
    #[serde(default)]
    pub student_certificate: String,
    pub student_course_months: Option<i32>,
    pub student_hours_per_week: Option<i32>,
    #[serde(default)]
    pub disability_adaptation: String,
    #[serde(default)]
    pub disabled_person_main_home: String,
    #[serde(default)]
    pub apprentice_declaration: String,
    #[serde(default)]
    pub care_leaver_proof: String,
    pub care_leaver_age_years: Option<i32>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub evidence_notes: String,
    #[serde(default)]
    pub declared_true: String,
    #[serde(default)]
    pub agrees_to_report_changes: String,
    #[serde(default)]
    pub fraud_warning_acknowledged: String,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub declarant_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub declaration_date: Option<Date>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO united_kingdom_council_tax_discount_applications (applicant_id, \
            billing_authority_id, claim_type, account_reference, application_date, \
            effective_date, applicant_status, property_address_as_full_text, \
            property_postcode, council_tax_band, main_residence, liable_role, \
            other_occupants, smi_certificate, qualifying_benefit, student_certificate, \
            student_course_months, student_hours_per_week, disability_adaptation, \
            disabled_person_main_home, apprentice_declaration, care_leaver_proof, \
            care_leaver_age_years, evidence_notes, declared_true, agrees_to_report_changes, \
            fraud_warning_acknowledged, declarant_name, declaration_date) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, \
            $20, $21, $22, $23, $24, $25, $26, $27, $28, $29) RETURNING *",
        )
        .bind(self.applicant_id)
        .bind(self.billing_authority_id)
        .bind(&self.claim_type)
        .bind(&self.account_reference)
        .bind(self.application_date)
        .bind(self.effective_date)
        .bind(&self.applicant_status)
        .bind(&self.property_address_as_full_text)
        .bind(&self.property_postcode)
        .bind(&self.council_tax_band)
        .bind(&self.main_residence)
        .bind(&self.liable_role)
        .bind(&self.other_occupants)
        .bind(&self.smi_certificate)
        .bind(&self.qualifying_benefit)
        .bind(&self.student_certificate)
        .bind(self.student_course_months)
        .bind(self.student_hours_per_week)
        .bind(&self.disability_adaptation)
        .bind(&self.disabled_person_main_home)
        .bind(&self.apprentice_declaration)
        .bind(&self.care_leaver_proof)
        .bind(self.care_leaver_age_years)
        .bind(&self.evidence_notes)
        .bind(&self.declared_true)
        .bind(&self.agrees_to_report_changes)
        .bind(&self.fraud_warning_acknowledged)
        .bind(&self.declarant_name)
        .bind(self.declaration_date)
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
            "UPDATE united_kingdom_council_tax_discount_applications SET applicant_id = $2, \
            billing_authority_id = $3, claim_type = $4, account_reference = $5, \
            application_date = $6, effective_date = $7, applicant_status = $8, \
            property_address_as_full_text = $9, property_postcode = $10, council_tax_band = \
            $11, main_residence = $12, liable_role = $13, other_occupants = $14, \
            smi_certificate = $15, qualifying_benefit = $16, student_certificate = $17, \
            student_course_months = $18, student_hours_per_week = $19, disability_adaptation \
            = $20, disabled_person_main_home = $21, apprentice_declaration = $22, \
            care_leaver_proof = $23, care_leaver_age_years = $24, evidence_notes = $25, \
            declared_true = $26, agrees_to_report_changes = $27, fraud_warning_acknowledged \
            = $28, declarant_name = $29, declaration_date = $30, updated_at = now() WHERE id \
            = $1 AND deleted_at IS NULL AND ($31::timestamptz IS NULL OR updated_at = $31) RETURNING *",
        )
        .bind(id)
        .bind(self.applicant_id)
        .bind(self.billing_authority_id)
        .bind(&self.claim_type)
        .bind(&self.account_reference)
        .bind(self.application_date)
        .bind(self.effective_date)
        .bind(&self.applicant_status)
        .bind(&self.property_address_as_full_text)
        .bind(&self.property_postcode)
        .bind(&self.council_tax_band)
        .bind(&self.main_residence)
        .bind(&self.liable_role)
        .bind(&self.other_occupants)
        .bind(&self.smi_certificate)
        .bind(&self.qualifying_benefit)
        .bind(&self.student_certificate)
        .bind(self.student_course_months)
        .bind(self.student_hours_per_week)
        .bind(&self.disability_adaptation)
        .bind(&self.disabled_person_main_home)
        .bind(&self.apprentice_declaration)
        .bind(&self.care_leaver_proof)
        .bind(self.care_leaver_age_years)
        .bind(&self.evidence_notes)
        .bind(&self.declared_true)
        .bind(&self.agrees_to_report_changes)
        .bind(&self.fraud_warning_acknowledged)
        .bind(&self.declarant_name)
        .bind(self.declaration_date)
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
    pub applicant_id: PatchValue<Uuid>,
    #[serde(default)]
    pub billing_authority_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub claim_type: PatchValue<String>,
    #[serde(default)]
    pub account_reference: PatchValue<String>,
    #[serde(default)]
    pub application_date: PatchNullable<Date>,
    #[serde(default)]
    pub effective_date: PatchNullable<Date>,
    #[serde(default)]
    pub applicant_status: PatchValue<String>,
    #[serde(default)]
    pub property_address_as_full_text: PatchValue<String>,
    #[serde(default)]
    pub property_postcode: PatchValue<String>,
    #[serde(default)]
    pub council_tax_band: PatchValue<String>,
    #[serde(default)]
    pub main_residence: PatchValue<String>,
    #[serde(default)]
    pub liable_role: PatchValue<String>,
    #[serde(default)]
    pub other_occupants: PatchValue<String>,
    #[serde(default)]
    pub smi_certificate: PatchValue<String>,
    #[serde(default)]
    pub qualifying_benefit: PatchValue<String>,
    #[serde(default)]
    pub student_certificate: PatchValue<String>,
    #[serde(default)]
    pub student_course_months: PatchNullable<i32>,
    #[serde(default)]
    pub student_hours_per_week: PatchNullable<i32>,
    #[serde(default)]
    pub disability_adaptation: PatchValue<String>,
    #[serde(default)]
    pub disabled_person_main_home: PatchValue<String>,
    #[serde(default)]
    pub apprentice_declaration: PatchValue<String>,
    #[serde(default)]
    pub care_leaver_proof: PatchValue<String>,
    #[serde(default)]
    pub care_leaver_age_years: PatchNullable<i32>,
    #[serde(default)]
    pub evidence_notes: PatchValue<String>,
    #[serde(default)]
    pub declared_true: PatchValue<String>,
    #[serde(default)]
    pub agrees_to_report_changes: PatchValue<String>,
    #[serde(default)]
    pub fraud_warning_acknowledged: PatchValue<String>,
    #[serde(default)]
    pub declarant_name: PatchValue<String>,
    #[serde(default)]
    pub declaration_date: PatchNullable<Date>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            applicant_id: self.applicant_id.apply(current.applicant_id),
            billing_authority_id: self.billing_authority_id.apply(current.billing_authority_id),
            claim_type: self.claim_type.apply(current.claim_type),
            account_reference: self.account_reference.apply(current.account_reference),
            application_date: self.application_date.apply(current.application_date),
            effective_date: self.effective_date.apply(current.effective_date),
            applicant_status: self.applicant_status.apply(current.applicant_status),
            property_address_as_full_text: self.property_address_as_full_text.apply(current.property_address_as_full_text),
            property_postcode: self.property_postcode.apply(current.property_postcode),
            council_tax_band: self.council_tax_band.apply(current.council_tax_band),
            main_residence: self.main_residence.apply(current.main_residence),
            liable_role: self.liable_role.apply(current.liable_role),
            other_occupants: self.other_occupants.apply(current.other_occupants),
            smi_certificate: self.smi_certificate.apply(current.smi_certificate),
            qualifying_benefit: self.qualifying_benefit.apply(current.qualifying_benefit),
            student_certificate: self.student_certificate.apply(current.student_certificate),
            student_course_months: self.student_course_months.apply(current.student_course_months),
            student_hours_per_week: self.student_hours_per_week.apply(current.student_hours_per_week),
            disability_adaptation: self.disability_adaptation.apply(current.disability_adaptation),
            disabled_person_main_home: self.disabled_person_main_home.apply(current.disabled_person_main_home),
            apprentice_declaration: self.apprentice_declaration.apply(current.apprentice_declaration),
            care_leaver_proof: self.care_leaver_proof.apply(current.care_leaver_proof),
            care_leaver_age_years: self.care_leaver_age_years.apply(current.care_leaver_age_years),
            evidence_notes: self.evidence_notes.apply(current.evidence_notes),
            declared_true: self.declared_true.apply(current.declared_true),
            agrees_to_report_changes: self.agrees_to_report_changes.apply(current.agrees_to_report_changes),
            fraud_warning_acknowledged: self.fraud_warning_acknowledged.apply(current.fraud_warning_acknowledged),
            declarant_name: self.declarant_name.apply(current.declarant_name),
            declaration_date: self.declaration_date.apply(current.declaration_date),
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
        .prefix("api/united-kingdom-council-tax-discount-application/united_kingdom_council_tax_discount_applications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
