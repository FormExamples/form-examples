#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::adverse_drug_reactions::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub suspected_drug: String,
    pub seriousness: String,
    pub prior_conclusive_reports: String,
    pub appeared_after_drug: String,
    pub improved_on_discontinuation: String,
    pub reappeared_on_rechallenge: String,
    pub alternative_causes_present: String,
    pub reappeared_with_placebo: String,
    pub toxic_drug_concentration: String,
    pub dose_response_relationship: String,
    pub similar_prior_reaction: String,
    pub confirmed_by_objective_evidence: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO adverse_drug_reactions (status, patient_identifier, assessed_at, care_setting, suspected_drug, seriousness, prior_conclusive_reports, appeared_after_drug, improved_on_discontinuation, reappeared_on_rechallenge, alternative_causes_present, reappeared_with_placebo, toxic_drug_concentration, dose_response_relationship, similar_prior_reaction, confirmed_by_objective_evidence, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.suspected_drug)
        .bind(&self.seriousness)
        .bind(&self.prior_conclusive_reports)
        .bind(&self.appeared_after_drug)
        .bind(&self.improved_on_discontinuation)
        .bind(&self.reappeared_on_rechallenge)
        .bind(&self.alternative_causes_present)
        .bind(&self.reappeared_with_placebo)
        .bind(&self.toxic_drug_concentration)
        .bind(&self.dose_response_relationship)
        .bind(&self.similar_prior_reaction)
        .bind(&self.confirmed_by_objective_evidence)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .fetch_one(db)
        .await
    }

    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE adverse_drug_reactions SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, suspected_drug = $6, seriousness = $7, prior_conclusive_reports = $8, appeared_after_drug = $9, improved_on_discontinuation = $10, reappeared_on_rechallenge = $11, alternative_causes_present = $12, reappeared_with_placebo = $13, toxic_drug_concentration = $14, dose_response_relationship = $15, similar_prior_reaction = $16, confirmed_by_objective_evidence = $17, clinical_notes = $18, patient_id = $19, clinician_id = $20, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($21::timestamptz IS NULL OR updated_at = $21) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.suspected_drug)
        .bind(&self.seriousness)
        .bind(&self.prior_conclusive_reports)
        .bind(&self.appeared_after_drug)
        .bind(&self.improved_on_discontinuation)
        .bind(&self.reappeared_on_rechallenge)
        .bind(&self.alternative_causes_present)
        .bind(&self.reappeared_with_placebo)
        .bind(&self.toxic_drug_concentration)
        .bind(&self.dose_response_relationship)
        .bind(&self.similar_prior_reaction)
        .bind(&self.confirmed_by_objective_evidence)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub suspected_drug: PatchValue<String>,
    #[serde(default)]
    pub seriousness: PatchValue<String>,
    #[serde(default)]
    pub prior_conclusive_reports: PatchValue<String>,
    #[serde(default)]
    pub appeared_after_drug: PatchValue<String>,
    #[serde(default)]
    pub improved_on_discontinuation: PatchValue<String>,
    #[serde(default)]
    pub reappeared_on_rechallenge: PatchValue<String>,
    #[serde(default)]
    pub alternative_causes_present: PatchValue<String>,
    #[serde(default)]
    pub reappeared_with_placebo: PatchValue<String>,
    #[serde(default)]
    pub toxic_drug_concentration: PatchValue<String>,
    #[serde(default)]
    pub dose_response_relationship: PatchValue<String>,
    #[serde(default)]
    pub similar_prior_reaction: PatchValue<String>,
    #[serde(default)]
    pub confirmed_by_objective_evidence: PatchValue<String>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            suspected_drug: self.suspected_drug.apply(current.suspected_drug),
            seriousness: self.seriousness.apply(current.seriousness),
            prior_conclusive_reports: self.prior_conclusive_reports.apply(current.prior_conclusive_reports),
            appeared_after_drug: self.appeared_after_drug.apply(current.appeared_after_drug),
            improved_on_discontinuation: self.improved_on_discontinuation.apply(current.improved_on_discontinuation),
            reappeared_on_rechallenge: self.reappeared_on_rechallenge.apply(current.reappeared_on_rechallenge),
            alternative_causes_present: self.alternative_causes_present.apply(current.alternative_causes_present),
            reappeared_with_placebo: self.reappeared_with_placebo.apply(current.reappeared_with_placebo),
            toxic_drug_concentration: self.toxic_drug_concentration.apply(current.toxic_drug_concentration),
            dose_response_relationship: self.dose_response_relationship.apply(current.dose_response_relationship),
            similar_prior_reaction: self.similar_prior_reaction.apply(current.similar_prior_reaction),
            confirmed_by_objective_evidence: self.confirmed_by_objective_evidence.apply(current.confirmed_by_objective_evidence),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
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
        .prefix("api/adverse-drug-reaction-report/adverse_drug_reactions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
