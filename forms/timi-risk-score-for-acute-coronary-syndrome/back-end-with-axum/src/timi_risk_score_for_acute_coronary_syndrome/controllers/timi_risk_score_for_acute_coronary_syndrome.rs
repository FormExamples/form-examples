#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::timi_risk_score_for_acute_coronary_syndromes::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clinician_name: String,
    pub clinician_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub working_diagnosis: String,
    pub patient_identifier: String,
    pub sex: String,
    pub age_over_65: String,
    pub three_or_more_cad_risk_factors: String,
    pub known_cad_stenosis: String,
    pub aspirin_use_prior_7_days: String,
    pub two_or_more_angina_episodes_24h: String,
    pub st_deviation: String,
    pub positive_cardiac_marker: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO timi_risk_score_for_acute_coronary_syndromes (patient_id, \
            clinician_id, clinician_name, clinician_role, assessed_at, care_setting, \
            working_diagnosis, patient_identifier, sex, age_over_65, \
            three_or_more_cad_risk_factors, known_cad_stenosis, aspirin_use_prior_7_days, \
            two_or_more_angina_episodes_24h, st_deviation, positive_cardiac_marker, \
            clinical_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.working_diagnosis)
        .bind(&self.patient_identifier)
        .bind(&self.sex)
        .bind(&self.age_over_65)
        .bind(&self.three_or_more_cad_risk_factors)
        .bind(&self.known_cad_stenosis)
        .bind(&self.aspirin_use_prior_7_days)
        .bind(&self.two_or_more_angina_episodes_24h)
        .bind(&self.st_deviation)
        .bind(&self.positive_cardiac_marker)
        .bind(&self.clinical_note)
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
            "UPDATE timi_risk_score_for_acute_coronary_syndromes SET patient_id = $2, \
            clinician_id = $3, clinician_name = $4, clinician_role = $5, assessed_at = \
            $6, care_setting = $7, working_diagnosis = $8, patient_identifier = $9, sex \
            = $10, age_over_65 = $11, three_or_more_cad_risk_factors = $12, \
            known_cad_stenosis = $13, aspirin_use_prior_7_days = $14, \
            two_or_more_angina_episodes_24h = $15, st_deviation = $16, \
            positive_cardiac_marker = $17, clinical_note = $18, updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.working_diagnosis)
        .bind(&self.patient_identifier)
        .bind(&self.sex)
        .bind(&self.age_over_65)
        .bind(&self.three_or_more_cad_risk_factors)
        .bind(&self.known_cad_stenosis)
        .bind(&self.aspirin_use_prior_7_days)
        .bind(&self.two_or_more_angina_episodes_24h)
        .bind(&self.st_deviation)
        .bind(&self.positive_cardiac_marker)
        .bind(&self.clinical_note)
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
    pub clinician_name: PatchValue<String>,
    #[serde(default)]
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub working_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub age_over_65: PatchValue<String>,
    #[serde(default)]
    pub three_or_more_cad_risk_factors: PatchValue<String>,
    #[serde(default)]
    pub known_cad_stenosis: PatchValue<String>,
    #[serde(default)]
    pub aspirin_use_prior_7_days: PatchValue<String>,
    #[serde(default)]
    pub two_or_more_angina_episodes_24h: PatchValue<String>,
    #[serde(default)]
    pub st_deviation: PatchValue<String>,
    #[serde(default)]
    pub positive_cardiac_marker: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            working_diagnosis: self.working_diagnosis.apply(current.working_diagnosis),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            sex: self.sex.apply(current.sex),
            age_over_65: self.age_over_65.apply(current.age_over_65),
            three_or_more_cad_risk_factors: self.three_or_more_cad_risk_factors.apply(current.three_or_more_cad_risk_factors),
            known_cad_stenosis: self.known_cad_stenosis.apply(current.known_cad_stenosis),
            aspirin_use_prior_7_days: self.aspirin_use_prior_7_days.apply(current.aspirin_use_prior_7_days),
            two_or_more_angina_episodes_24h: self.two_or_more_angina_episodes_24h.apply(current.two_or_more_angina_episodes_24h),
            st_deviation: self.st_deviation.apply(current.st_deviation),
            positive_cardiac_marker: self.positive_cardiac_marker.apply(current.positive_cardiac_marker),
            clinical_note: self.clinical_note.apply(current.clinical_note),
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
        .prefix("api/timi-risk-score-for-acute-coronary-syndrome/timi_risk_score_for_acute_coronary_syndromes/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
