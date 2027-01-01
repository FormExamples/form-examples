#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::us_fmla_wh380es::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub inpatient_care: String,
    pub incapacity_plus_treatment: String,
    pub pregnancy_or_prenatal: String,
    pub chronic_condition: String,
    pub permanent_or_multiple_treatments: String,
    pub unable_essential_functions: String,
    pub leave_schedule_type: String,
    pub gina_genetic_info_excluded: String,
    pub provider_signed: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO us_fmla_wh380es (status, patient_identifier, assessed_at, care_setting, inpatient_care, incapacity_plus_treatment, pregnancy_or_prenatal, chronic_condition, permanent_or_multiple_treatments, unable_essential_functions, leave_schedule_type, gina_genetic_info_excluded, provider_signed, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.inpatient_care)
        .bind(&self.incapacity_plus_treatment)
        .bind(&self.pregnancy_or_prenatal)
        .bind(&self.chronic_condition)
        .bind(&self.permanent_or_multiple_treatments)
        .bind(&self.unable_essential_functions)
        .bind(&self.leave_schedule_type)
        .bind(&self.gina_genetic_info_excluded)
        .bind(&self.provider_signed)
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
            "UPDATE us_fmla_wh380es SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, inpatient_care = $6, incapacity_plus_treatment = $7, pregnancy_or_prenatal = $8, chronic_condition = $9, permanent_or_multiple_treatments = $10, unable_essential_functions = $11, leave_schedule_type = $12, gina_genetic_info_excluded = $13, provider_signed = $14, clinical_notes = $15, patient_id = $16, clinician_id = $17, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.inpatient_care)
        .bind(&self.incapacity_plus_treatment)
        .bind(&self.pregnancy_or_prenatal)
        .bind(&self.chronic_condition)
        .bind(&self.permanent_or_multiple_treatments)
        .bind(&self.unable_essential_functions)
        .bind(&self.leave_schedule_type)
        .bind(&self.gina_genetic_info_excluded)
        .bind(&self.provider_signed)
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
    pub inpatient_care: PatchValue<String>,
    #[serde(default)]
    pub incapacity_plus_treatment: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_or_prenatal: PatchValue<String>,
    #[serde(default)]
    pub chronic_condition: PatchValue<String>,
    #[serde(default)]
    pub permanent_or_multiple_treatments: PatchValue<String>,
    #[serde(default)]
    pub unable_essential_functions: PatchValue<String>,
    #[serde(default)]
    pub leave_schedule_type: PatchValue<String>,
    #[serde(default)]
    pub gina_genetic_info_excluded: PatchValue<String>,
    #[serde(default)]
    pub provider_signed: PatchValue<String>,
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
            inpatient_care: self.inpatient_care.apply(current.inpatient_care),
            incapacity_plus_treatment: self.incapacity_plus_treatment.apply(current.incapacity_plus_treatment),
            pregnancy_or_prenatal: self.pregnancy_or_prenatal.apply(current.pregnancy_or_prenatal),
            chronic_condition: self.chronic_condition.apply(current.chronic_condition),
            permanent_or_multiple_treatments: self.permanent_or_multiple_treatments.apply(current.permanent_or_multiple_treatments),
            unable_essential_functions: self.unable_essential_functions.apply(current.unable_essential_functions),
            leave_schedule_type: self.leave_schedule_type.apply(current.leave_schedule_type),
            gina_genetic_info_excluded: self.gina_genetic_info_excluded.apply(current.gina_genetic_info_excluded),
            provider_signed: self.provider_signed.apply(current.provider_signed),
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
        .prefix("api/united-states-fmla-medical-certification-wh-380-e/us_fmla_wh380es/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
