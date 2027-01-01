#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::newborn_blood_spot_screenings::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub sample_taker_role: String,
    pub care_setting: String,
    #[validate(custom(function = "plausible_date"))]
    pub record_date: Option<Date>,
    pub time_of_birth: Option<String>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub gestation_weeks: Option<f64>,
    pub previously_screened: String,
    pub consent_given: String,
    #[validate(length(max = TEXT_MAX))]
    pub decline_reason: String,
    #[validate(custom(function = "plausible_date"))]
    pub sample_date: Option<Date>,
    pub sample_time: Option<String>,
    pub age_at_sample_days: Option<i32>,
    pub sampling_site: String,
    #[validate(length(max = TEXT_MAX))]
    pub sample_notes: String,
    pub sample_adequacy: String,
    pub spot_quality_issue: String,
    pub is_repeat: String,
    pub repeat_reason: String,
    pub scd_result: String,
    pub cf_result: String,
    pub cht_result: String,
    pub pku_result: String,
    pub mcadd_result: String,
    pub msud_result: String,
    pub iva_result: String,
    pub ga1_result: String,
    pub hcu_result: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_context: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO newborn_blood_spot_screenings (patient_id, clinician_id, \
            sample_taker_role, care_setting, record_date, time_of_birth, gestation_weeks, \
            previously_screened, consent_given, decline_reason, sample_date, sample_time, \
            age_at_sample_days, sampling_site, sample_notes, sample_adequacy, \
            spot_quality_issue, is_repeat, repeat_reason, scd_result, cf_result, cht_result, \
            pku_result, mcadd_result, msud_result, iva_result, ga1_result, hcu_result, \
            clinical_context) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29) \
            RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.sample_taker_role)
        .bind(&self.care_setting)
        .bind(self.record_date)
        .bind(&self.time_of_birth)
        .bind(self.gestation_weeks)
        .bind(&self.previously_screened)
        .bind(&self.consent_given)
        .bind(&self.decline_reason)
        .bind(self.sample_date)
        .bind(&self.sample_time)
        .bind(self.age_at_sample_days)
        .bind(&self.sampling_site)
        .bind(&self.sample_notes)
        .bind(&self.sample_adequacy)
        .bind(&self.spot_quality_issue)
        .bind(&self.is_repeat)
        .bind(&self.repeat_reason)
        .bind(&self.scd_result)
        .bind(&self.cf_result)
        .bind(&self.cht_result)
        .bind(&self.pku_result)
        .bind(&self.mcadd_result)
        .bind(&self.msud_result)
        .bind(&self.iva_result)
        .bind(&self.ga1_result)
        .bind(&self.hcu_result)
        .bind(&self.clinical_context)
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
            "UPDATE newborn_blood_spot_screenings SET patient_id = $2, clinician_id = $3, \
            sample_taker_role = $4, care_setting = $5, record_date = $6, time_of_birth = \
            $7, gestation_weeks = $8, previously_screened = $9, consent_given = $10, \
            decline_reason = $11, sample_date = $12, sample_time = $13, \
            age_at_sample_days = $14, sampling_site = $15, sample_notes = $16, \
            sample_adequacy = $17, spot_quality_issue = $18, is_repeat = $19, \
            repeat_reason = $20, scd_result = $21, cf_result = $22, cht_result = $23, \
            pku_result = $24, mcadd_result = $25, msud_result = $26, iva_result = $27, \
            ga1_result = $28, hcu_result = $29, clinical_context = $30, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($31::timestamptz IS NULL OR updated_at = $31) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.sample_taker_role)
        .bind(&self.care_setting)
        .bind(self.record_date)
        .bind(&self.time_of_birth)
        .bind(self.gestation_weeks)
        .bind(&self.previously_screened)
        .bind(&self.consent_given)
        .bind(&self.decline_reason)
        .bind(self.sample_date)
        .bind(&self.sample_time)
        .bind(self.age_at_sample_days)
        .bind(&self.sampling_site)
        .bind(&self.sample_notes)
        .bind(&self.sample_adequacy)
        .bind(&self.spot_quality_issue)
        .bind(&self.is_repeat)
        .bind(&self.repeat_reason)
        .bind(&self.scd_result)
        .bind(&self.cf_result)
        .bind(&self.cht_result)
        .bind(&self.pku_result)
        .bind(&self.mcadd_result)
        .bind(&self.msud_result)
        .bind(&self.iva_result)
        .bind(&self.ga1_result)
        .bind(&self.hcu_result)
        .bind(&self.clinical_context)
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
    pub sample_taker_role: PatchValue<String>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub record_date: PatchNullable<Date>,
    #[serde(default)]
    pub time_of_birth: PatchNullable<String>,
    #[serde(default)]
    pub gestation_weeks: PatchNullable<f64>,
    #[serde(default)]
    pub previously_screened: PatchValue<String>,
    #[serde(default)]
    pub consent_given: PatchValue<String>,
    #[serde(default)]
    pub decline_reason: PatchValue<String>,
    #[serde(default)]
    pub sample_date: PatchNullable<Date>,
    #[serde(default)]
    pub sample_time: PatchNullable<String>,
    #[serde(default)]
    pub age_at_sample_days: PatchNullable<i32>,
    #[serde(default)]
    pub sampling_site: PatchValue<String>,
    #[serde(default)]
    pub sample_notes: PatchValue<String>,
    #[serde(default)]
    pub sample_adequacy: PatchValue<String>,
    #[serde(default)]
    pub spot_quality_issue: PatchValue<String>,
    #[serde(default)]
    pub is_repeat: PatchValue<String>,
    #[serde(default)]
    pub repeat_reason: PatchValue<String>,
    #[serde(default)]
    pub scd_result: PatchValue<String>,
    #[serde(default)]
    pub cf_result: PatchValue<String>,
    #[serde(default)]
    pub cht_result: PatchValue<String>,
    #[serde(default)]
    pub pku_result: PatchValue<String>,
    #[serde(default)]
    pub mcadd_result: PatchValue<String>,
    #[serde(default)]
    pub msud_result: PatchValue<String>,
    #[serde(default)]
    pub iva_result: PatchValue<String>,
    #[serde(default)]
    pub ga1_result: PatchValue<String>,
    #[serde(default)]
    pub hcu_result: PatchValue<String>,
    #[serde(default)]
    pub clinical_context: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            sample_taker_role: self.sample_taker_role.apply(current.sample_taker_role),
            care_setting: self.care_setting.apply(current.care_setting),
            record_date: self.record_date.apply(current.record_date),
            time_of_birth: self.time_of_birth.apply(current.time_of_birth),
            gestation_weeks: self.gestation_weeks.apply(current.gestation_weeks),
            previously_screened: self.previously_screened.apply(current.previously_screened),
            consent_given: self.consent_given.apply(current.consent_given),
            decline_reason: self.decline_reason.apply(current.decline_reason),
            sample_date: self.sample_date.apply(current.sample_date),
            sample_time: self.sample_time.apply(current.sample_time),
            age_at_sample_days: self.age_at_sample_days.apply(current.age_at_sample_days),
            sampling_site: self.sampling_site.apply(current.sampling_site),
            sample_notes: self.sample_notes.apply(current.sample_notes),
            sample_adequacy: self.sample_adequacy.apply(current.sample_adequacy),
            spot_quality_issue: self.spot_quality_issue.apply(current.spot_quality_issue),
            is_repeat: self.is_repeat.apply(current.is_repeat),
            repeat_reason: self.repeat_reason.apply(current.repeat_reason),
            scd_result: self.scd_result.apply(current.scd_result),
            cf_result: self.cf_result.apply(current.cf_result),
            cht_result: self.cht_result.apply(current.cht_result),
            pku_result: self.pku_result.apply(current.pku_result),
            mcadd_result: self.mcadd_result.apply(current.mcadd_result),
            msud_result: self.msud_result.apply(current.msud_result),
            iva_result: self.iva_result.apply(current.iva_result),
            ga1_result: self.ga1_result.apply(current.ga1_result),
            hcu_result: self.hcu_result.apply(current.hcu_result),
            clinical_context: self.clinical_context.apply(current.clinical_context),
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
        .prefix("api/newborn-blood-spot-screening/newborn_blood_spot_screenings/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
