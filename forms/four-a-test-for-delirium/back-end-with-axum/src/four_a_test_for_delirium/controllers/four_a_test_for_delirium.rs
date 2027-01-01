#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::four_a_test_for_deliriums::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub patient_identifier: String,
    pub patient_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Option<Date>,
    pub assessment_time: Option<Time>,
    pub setting: String,
    pub assessor_name: String,
    pub assessor_role: String,
    pub alertness: String,
    pub amt4: String,
    pub attention_months: String,
    pub acute_change: String,
    pub acute_change_source: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO four_a_test_for_deliriums (patient_id, clinician_id, \
            patient_identifier, patient_name, date_of_birth, assessment_date, \
            assessment_time, setting, assessor_name, assessor_role, alertness, amt4, \
            attention_months, acute_change, acute_change_source, clinical_notes) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.patient_identifier)
        .bind(&self.patient_name)
        .bind(self.date_of_birth)
        .bind(self.assessment_date)
        .bind(self.assessment_time)
        .bind(&self.setting)
        .bind(&self.assessor_name)
        .bind(&self.assessor_role)
        .bind(&self.alertness)
        .bind(&self.amt4)
        .bind(&self.attention_months)
        .bind(&self.acute_change)
        .bind(&self.acute_change_source)
        .bind(&self.clinical_notes)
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
            "UPDATE four_a_test_for_deliriums SET patient_id = $2, clinician_id = $3, \
            patient_identifier = $4, patient_name = $5, date_of_birth = $6, \
            assessment_date = $7, assessment_time = $8, setting = $9, assessor_name = \
            $10, assessor_role = $11, alertness = $12, amt4 = $13, attention_months = \
            $14, acute_change = $15, acute_change_source = $16, clinical_notes = $17, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.patient_identifier)
        .bind(&self.patient_name)
        .bind(self.date_of_birth)
        .bind(self.assessment_date)
        .bind(self.assessment_time)
        .bind(&self.setting)
        .bind(&self.assessor_name)
        .bind(&self.assessor_role)
        .bind(&self.alertness)
        .bind(&self.amt4)
        .bind(&self.attention_months)
        .bind(&self.acute_change)
        .bind(&self.acute_change_source)
        .bind(&self.clinical_notes)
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
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub patient_name: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchNullable<Date>,
    #[serde(default)]
    pub assessment_date: PatchNullable<Date>,
    #[serde(default)]
    pub assessment_time: PatchNullable<Time>,
    #[serde(default)]
    pub setting: PatchValue<String>,
    #[serde(default)]
    pub assessor_name: PatchValue<String>,
    #[serde(default)]
    pub assessor_role: PatchValue<String>,
    #[serde(default)]
    pub alertness: PatchValue<String>,
    #[serde(default)]
    pub amt4: PatchValue<String>,
    #[serde(default)]
    pub attention_months: PatchValue<String>,
    #[serde(default)]
    pub acute_change: PatchValue<String>,
    #[serde(default)]
    pub acute_change_source: PatchValue<String>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            patient_name: self.patient_name.apply(current.patient_name),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            assessment_time: self.assessment_time.apply(current.assessment_time),
            setting: self.setting.apply(current.setting),
            assessor_name: self.assessor_name.apply(current.assessor_name),
            assessor_role: self.assessor_role.apply(current.assessor_role),
            alertness: self.alertness.apply(current.alertness),
            amt4: self.amt4.apply(current.amt4),
            attention_months: self.attention_months.apply(current.attention_months),
            acute_change: self.acute_change.apply(current.acute_change),
            acute_change_source: self.acute_change_source.apply(current.acute_change_source),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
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
        .prefix("api/four-a-test-for-delirium/four_a_test_for_deliriums/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
