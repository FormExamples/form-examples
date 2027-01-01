#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::bowel_cancer_screening_fits::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub reviewed_at: Option<DateTimeWithTimeZone>,
    pub screening_hub: String,
    pub participant_identifier: String,
    pub age: Option<i32>,
    pub within_age_range: String,
    pub recall_interval: String,
    #[validate(custom(function = "plausible_date"))]
    pub invitation_date: Option<Date>,
    pub previous_outcome: String,
    #[validate(custom(function = "plausible_date"))]
    pub last_screen_date: Option<Date>,
    pub kit_returned: String,
    #[validate(custom(function = "plausible_date"))]
    pub return_date: Option<Date>,
    pub sample_adequacy: String,
    pub spoilt_reason: String,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub faecal_haemoglobin_ug_g: Option<f64>,
    pub assay: String,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub threshold_applied: Option<f64>,
    pub red_flag_symptoms: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
    #[validate(length(max = TEXT_MAX))]
    pub context: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO bowel_cancer_screening_fits (patient_id, clinician_id, reviewed_at, \
            screening_hub, participant_identifier, age, within_age_range, recall_interval, \
            invitation_date, previous_outcome, last_screen_date, kit_returned, return_date, \
            sample_adequacy, spoilt_reason, faecal_haemoglobin_ug_g, assay, \
            threshold_applied, red_flag_symptoms, clinical_note, context) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, \
            $21) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.reviewed_at)
        .bind(&self.screening_hub)
        .bind(&self.participant_identifier)
        .bind(self.age)
        .bind(&self.within_age_range)
        .bind(&self.recall_interval)
        .bind(self.invitation_date)
        .bind(&self.previous_outcome)
        .bind(self.last_screen_date)
        .bind(&self.kit_returned)
        .bind(self.return_date)
        .bind(&self.sample_adequacy)
        .bind(&self.spoilt_reason)
        .bind(self.faecal_haemoglobin_ug_g)
        .bind(&self.assay)
        .bind(self.threshold_applied)
        .bind(&self.red_flag_symptoms)
        .bind(&self.clinical_note)
        .bind(&self.context)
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
            "UPDATE bowel_cancer_screening_fits SET patient_id = $2, clinician_id = $3, \
            reviewed_at = $4, screening_hub = $5, participant_identifier = $6, age = $7, \
            within_age_range = $8, recall_interval = $9, invitation_date = $10, \
            previous_outcome = $11, last_screen_date = $12, kit_returned = $13, \
            return_date = $14, sample_adequacy = $15, spoilt_reason = $16, \
            faecal_haemoglobin_ug_g = $17, assay = $18, threshold_applied = $19, \
            red_flag_symptoms = $20, clinical_note = $21, context = $22, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($23::timestamptz IS NULL OR updated_at = $23) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.reviewed_at)
        .bind(&self.screening_hub)
        .bind(&self.participant_identifier)
        .bind(self.age)
        .bind(&self.within_age_range)
        .bind(&self.recall_interval)
        .bind(self.invitation_date)
        .bind(&self.previous_outcome)
        .bind(self.last_screen_date)
        .bind(&self.kit_returned)
        .bind(self.return_date)
        .bind(&self.sample_adequacy)
        .bind(&self.spoilt_reason)
        .bind(self.faecal_haemoglobin_ug_g)
        .bind(&self.assay)
        .bind(self.threshold_applied)
        .bind(&self.red_flag_symptoms)
        .bind(&self.clinical_note)
        .bind(&self.context)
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
    pub reviewed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub screening_hub: PatchValue<String>,
    #[serde(default)]
    pub participant_identifier: PatchValue<String>,
    #[serde(default)]
    pub age: PatchNullable<i32>,
    #[serde(default)]
    pub within_age_range: PatchValue<String>,
    #[serde(default)]
    pub recall_interval: PatchValue<String>,
    #[serde(default)]
    pub invitation_date: PatchNullable<Date>,
    #[serde(default)]
    pub previous_outcome: PatchValue<String>,
    #[serde(default)]
    pub last_screen_date: PatchNullable<Date>,
    #[serde(default)]
    pub kit_returned: PatchValue<String>,
    #[serde(default)]
    pub return_date: PatchNullable<Date>,
    #[serde(default)]
    pub sample_adequacy: PatchValue<String>,
    #[serde(default)]
    pub spoilt_reason: PatchValue<String>,
    #[serde(default)]
    pub faecal_haemoglobin_ug_g: PatchNullable<f64>,
    #[serde(default)]
    pub assay: PatchValue<String>,
    #[serde(default)]
    pub threshold_applied: PatchNullable<f64>,
    #[serde(default)]
    pub red_flag_symptoms: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
    #[serde(default)]
    pub context: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            reviewed_at: self.reviewed_at.apply(current.reviewed_at),
            screening_hub: self.screening_hub.apply(current.screening_hub),
            participant_identifier: self.participant_identifier.apply(current.participant_identifier),
            age: self.age.apply(current.age),
            within_age_range: self.within_age_range.apply(current.within_age_range),
            recall_interval: self.recall_interval.apply(current.recall_interval),
            invitation_date: self.invitation_date.apply(current.invitation_date),
            previous_outcome: self.previous_outcome.apply(current.previous_outcome),
            last_screen_date: self.last_screen_date.apply(current.last_screen_date),
            kit_returned: self.kit_returned.apply(current.kit_returned),
            return_date: self.return_date.apply(current.return_date),
            sample_adequacy: self.sample_adequacy.apply(current.sample_adequacy),
            spoilt_reason: self.spoilt_reason.apply(current.spoilt_reason),
            faecal_haemoglobin_ug_g: self.faecal_haemoglobin_ug_g.apply(current.faecal_haemoglobin_ug_g),
            assay: self.assay.apply(current.assay),
            threshold_applied: self.threshold_applied.apply(current.threshold_applied),
            red_flag_symptoms: self.red_flag_symptoms.apply(current.red_flag_symptoms),
            clinical_note: self.clinical_note.apply(current.clinical_note),
            context: self.context.apply(current.context),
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
        .prefix("api/bowel-cancer-screening-with-faecal-immunochemical-test/bowel_cancer_screening_fits/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
