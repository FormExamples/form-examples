#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::microbiology_culture_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub originating_request_reference: String,
    pub report_status: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    pub specimen_type: String,
    pub specimen_site_detail: String,
    pub specimen_condition: String,
    pub clinical_history: String,
    pub gram_stain_result: String,
    pub culture_result: String,
    pub organism_isolated: String,
    pub second_organism_isolated: String,
    pub colony_count: String,
    pub antibiotic_sensitivities: String,
    pub resistance_mrsa: bool,
    pub resistance_esbl: bool,
    pub resistance_cpe: bool,
    pub c_difficile_toxin: String,
    pub acid_fast_bacilli: String,
    pub pcr_result: String,
    pub critical_organism: bool,
    pub findings_narrative: String,
    pub impression: String,
    pub reporting_category: String,
    pub recommended_follow_up: String,
    pub critical_result_communicated: bool,
    pub reported_to: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO microbiology_culture_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            specimen_type, specimen_site_detail, specimen_condition, clinical_history, \
            gram_stain_result, culture_result, organism_isolated, \
            second_organism_isolated, colony_count, antibiotic_sensitivities, \
            resistance_mrsa, resistance_esbl, resistance_cpe, c_difficile_toxin, \
            acid_fast_bacilli, pcr_result, critical_organism, findings_narrative, \
            impression, reporting_category, recommended_follow_up, \
            critical_result_communicated, reported_to) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27, $28, $29) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.specimen_type)
        .bind(&self.specimen_site_detail)
        .bind(&self.specimen_condition)
        .bind(&self.clinical_history)
        .bind(&self.gram_stain_result)
        .bind(&self.culture_result)
        .bind(&self.organism_isolated)
        .bind(&self.second_organism_isolated)
        .bind(&self.colony_count)
        .bind(&self.antibiotic_sensitivities)
        .bind(self.resistance_mrsa)
        .bind(self.resistance_esbl)
        .bind(self.resistance_cpe)
        .bind(&self.c_difficile_toxin)
        .bind(&self.acid_fast_bacilli)
        .bind(&self.pcr_result)
        .bind(self.critical_organism)
        .bind(&self.findings_narrative)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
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
            "UPDATE microbiology_culture_test_results SET patient_id = $2, clinician_id = \
            $3, originating_request_reference = $4, report_status = $5, performed_date = \
            $6, reported_date = $7, specimen_type = $8, specimen_site_detail = $9, \
            specimen_condition = $10, clinical_history = $11, gram_stain_result = $12, \
            culture_result = $13, organism_isolated = $14, second_organism_isolated = \
            $15, colony_count = $16, antibiotic_sensitivities = $17, resistance_mrsa = \
            $18, resistance_esbl = $19, resistance_cpe = $20, c_difficile_toxin = $21, \
            acid_fast_bacilli = $22, pcr_result = $23, critical_organism = $24, \
            findings_narrative = $25, impression = $26, reporting_category = $27, \
            recommended_follow_up = $28, critical_result_communicated = $29, reported_to \
            = $30, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($31::timestamptz IS NULL OR updated_at = $31) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.specimen_type)
        .bind(&self.specimen_site_detail)
        .bind(&self.specimen_condition)
        .bind(&self.clinical_history)
        .bind(&self.gram_stain_result)
        .bind(&self.culture_result)
        .bind(&self.organism_isolated)
        .bind(&self.second_organism_isolated)
        .bind(&self.colony_count)
        .bind(&self.antibiotic_sensitivities)
        .bind(self.resistance_mrsa)
        .bind(self.resistance_esbl)
        .bind(self.resistance_cpe)
        .bind(&self.c_difficile_toxin)
        .bind(&self.acid_fast_bacilli)
        .bind(&self.pcr_result)
        .bind(self.critical_organism)
        .bind(&self.findings_narrative)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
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
    pub originating_request_reference: PatchValue<String>,
    #[serde(default)]
    pub report_status: PatchValue<String>,
    #[serde(default)]
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub specimen_type: PatchValue<String>,
    #[serde(default)]
    pub specimen_site_detail: PatchValue<String>,
    #[serde(default)]
    pub specimen_condition: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub gram_stain_result: PatchValue<String>,
    #[serde(default)]
    pub culture_result: PatchValue<String>,
    #[serde(default)]
    pub organism_isolated: PatchValue<String>,
    #[serde(default)]
    pub second_organism_isolated: PatchValue<String>,
    #[serde(default)]
    pub colony_count: PatchValue<String>,
    #[serde(default)]
    pub antibiotic_sensitivities: PatchValue<String>,
    #[serde(default)]
    pub resistance_mrsa: PatchValue<bool>,
    #[serde(default)]
    pub resistance_esbl: PatchValue<bool>,
    #[serde(default)]
    pub resistance_cpe: PatchValue<bool>,
    #[serde(default)]
    pub c_difficile_toxin: PatchValue<String>,
    #[serde(default)]
    pub acid_fast_bacilli: PatchValue<String>,
    #[serde(default)]
    pub pcr_result: PatchValue<String>,
    #[serde(default)]
    pub critical_organism: PatchValue<bool>,
    #[serde(default)]
    pub findings_narrative: PatchValue<String>,
    #[serde(default)]
    pub impression: PatchValue<String>,
    #[serde(default)]
    pub reporting_category: PatchValue<String>,
    #[serde(default)]
    pub recommended_follow_up: PatchValue<String>,
    #[serde(default)]
    pub critical_result_communicated: PatchValue<bool>,
    #[serde(default)]
    pub reported_to: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            originating_request_reference: self.originating_request_reference.apply(current.originating_request_reference),
            report_status: self.report_status.apply(current.report_status),
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            specimen_type: self.specimen_type.apply(current.specimen_type),
            specimen_site_detail: self.specimen_site_detail.apply(current.specimen_site_detail),
            specimen_condition: self.specimen_condition.apply(current.specimen_condition),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            gram_stain_result: self.gram_stain_result.apply(current.gram_stain_result),
            culture_result: self.culture_result.apply(current.culture_result),
            organism_isolated: self.organism_isolated.apply(current.organism_isolated),
            second_organism_isolated: self.second_organism_isolated.apply(current.second_organism_isolated),
            colony_count: self.colony_count.apply(current.colony_count),
            antibiotic_sensitivities: self.antibiotic_sensitivities.apply(current.antibiotic_sensitivities),
            resistance_mrsa: self.resistance_mrsa.apply(current.resistance_mrsa),
            resistance_esbl: self.resistance_esbl.apply(current.resistance_esbl),
            resistance_cpe: self.resistance_cpe.apply(current.resistance_cpe),
            c_difficile_toxin: self.c_difficile_toxin.apply(current.c_difficile_toxin),
            acid_fast_bacilli: self.acid_fast_bacilli.apply(current.acid_fast_bacilli),
            pcr_result: self.pcr_result.apply(current.pcr_result),
            critical_organism: self.critical_organism.apply(current.critical_organism),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            impression: self.impression.apply(current.impression),
            reporting_category: self.reporting_category.apply(current.reporting_category),
            recommended_follow_up: self.recommended_follow_up.apply(current.recommended_follow_up),
            critical_result_communicated: self.critical_result_communicated.apply(current.critical_result_communicated),
            reported_to: self.reported_to.apply(current.reported_to),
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
        .prefix("api/microbiology-culture-test-result/microbiology_culture_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
