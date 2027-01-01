#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_polypharmacy_reviews::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub total_regular_medications: Option<i32>,
    pub total_prn_medications: Option<i32>,
    pub polypharmacy_flag: String,
    #[validate(custom(function = "plausible_date"))]
    pub medication_review_date: Option<Date>,
    pub falls_risk_medications: String,
    #[validate(length(max = TEXT_MAX))]
    pub falls_risk_medication_details: String,
    pub anticholinergic_burden: String,
    pub drug_interactions_identified: String,
    #[validate(length(max = TEXT_MAX))]
    pub drug_interaction_details: String,
    pub adherence_concerns: String,
    #[validate(length(max = TEXT_MAX))]
    pub adherence_details: String,
    pub stopp_start_review_done: String,
    #[validate(length(max = TEXT_MAX))]
    pub deprescribing_opportunities: String,
    #[validate(length(max = TEXT_MAX))]
    pub polypharmacy_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_polypharmacy_reviews (assessment_id, \
            total_regular_medications, total_prn_medications, polypharmacy_flag, \
            medication_review_date, falls_risk_medications, \
            falls_risk_medication_details, anticholinergic_burden, \
            drug_interactions_identified, drug_interaction_details, adherence_concerns, \
            adherence_details, stopp_start_review_done, deprescribing_opportunities, \
            polypharmacy_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, \
            $12, $13, $14, $15) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.total_regular_medications)
        .bind(self.total_prn_medications)
        .bind(&self.polypharmacy_flag)
        .bind(self.medication_review_date)
        .bind(&self.falls_risk_medications)
        .bind(&self.falls_risk_medication_details)
        .bind(&self.anticholinergic_burden)
        .bind(&self.drug_interactions_identified)
        .bind(&self.drug_interaction_details)
        .bind(&self.adherence_concerns)
        .bind(&self.adherence_details)
        .bind(&self.stopp_start_review_done)
        .bind(&self.deprescribing_opportunities)
        .bind(&self.polypharmacy_notes)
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
            "UPDATE assessment_polypharmacy_reviews SET assessment_id = $2, \
            total_regular_medications = $3, total_prn_medications = $4, \
            polypharmacy_flag = $5, medication_review_date = $6, falls_risk_medications \
            = $7, falls_risk_medication_details = $8, anticholinergic_burden = $9, \
            drug_interactions_identified = $10, drug_interaction_details = $11, \
            adherence_concerns = $12, adherence_details = $13, stopp_start_review_done = \
            $14, deprescribing_opportunities = $15, polypharmacy_notes = $16, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.total_regular_medications)
        .bind(self.total_prn_medications)
        .bind(&self.polypharmacy_flag)
        .bind(self.medication_review_date)
        .bind(&self.falls_risk_medications)
        .bind(&self.falls_risk_medication_details)
        .bind(&self.anticholinergic_burden)
        .bind(&self.drug_interactions_identified)
        .bind(&self.drug_interaction_details)
        .bind(&self.adherence_concerns)
        .bind(&self.adherence_details)
        .bind(&self.stopp_start_review_done)
        .bind(&self.deprescribing_opportunities)
        .bind(&self.polypharmacy_notes)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub total_regular_medications: PatchNullable<i32>,
    #[serde(default)]
    pub total_prn_medications: PatchNullable<i32>,
    #[serde(default)]
    pub polypharmacy_flag: PatchValue<String>,
    #[serde(default)]
    pub medication_review_date: PatchNullable<Date>,
    #[serde(default)]
    pub falls_risk_medications: PatchValue<String>,
    #[serde(default)]
    pub falls_risk_medication_details: PatchValue<String>,
    #[serde(default)]
    pub anticholinergic_burden: PatchValue<String>,
    #[serde(default)]
    pub drug_interactions_identified: PatchValue<String>,
    #[serde(default)]
    pub drug_interaction_details: PatchValue<String>,
    #[serde(default)]
    pub adherence_concerns: PatchValue<String>,
    #[serde(default)]
    pub adherence_details: PatchValue<String>,
    #[serde(default)]
    pub stopp_start_review_done: PatchValue<String>,
    #[serde(default)]
    pub deprescribing_opportunities: PatchValue<String>,
    #[serde(default)]
    pub polypharmacy_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            total_regular_medications: self.total_regular_medications.apply(current.total_regular_medications),
            total_prn_medications: self.total_prn_medications.apply(current.total_prn_medications),
            polypharmacy_flag: self.polypharmacy_flag.apply(current.polypharmacy_flag),
            medication_review_date: self.medication_review_date.apply(current.medication_review_date),
            falls_risk_medications: self.falls_risk_medications.apply(current.falls_risk_medications),
            falls_risk_medication_details: self.falls_risk_medication_details.apply(current.falls_risk_medication_details),
            anticholinergic_burden: self.anticholinergic_burden.apply(current.anticholinergic_burden),
            drug_interactions_identified: self.drug_interactions_identified.apply(current.drug_interactions_identified),
            drug_interaction_details: self.drug_interaction_details.apply(current.drug_interaction_details),
            adherence_concerns: self.adherence_concerns.apply(current.adherence_concerns),
            adherence_details: self.adherence_details.apply(current.adherence_details),
            stopp_start_review_done: self.stopp_start_review_done.apply(current.stopp_start_review_done),
            deprescribing_opportunities: self.deprescribing_opportunities.apply(current.deprescribing_opportunities),
            polypharmacy_notes: self.polypharmacy_notes.apply(current.polypharmacy_notes),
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
        .prefix("api/gerontology-assessment/assessment_polypharmacy_reviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
