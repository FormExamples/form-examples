#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::nursing_care_plans::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub nurse_name: String,
    pub nurse_role: String,
    #[validate(length(max = TEXT_MAX))]
    pub nmc_number: String,
    pub authored_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub plan_type: String,
    pub model_used: String,
    #[validate(length(max = TEXT_MAX))]
    pub patient_identifier: String,
    #[validate(length(max = TEXT_MAX))]
    pub patient_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    pub sex: String,
    #[validate(length(max = TEXT_MAX))]
    pub ward_location: String,
    #[validate(length(max = TEXT_MAX))]
    pub handover_note: String,
    #[validate(custom(function = "plausible_date"))]
    pub review_date: Option<Date>,
    pub falls_risk_done: String,
    pub falls_risk_level: String,
    #[validate(custom(function = "plausible_date"))]
    pub falls_risk_assessed_on: Option<Date>,
    pub falls_risk_actioned: String,
    pub pressure_ulcer_risk_done: String,
    pub pressure_ulcer_risk_level: String,
    #[validate(custom(function = "plausible_date"))]
    pub pressure_ulcer_risk_assessed_on: Option<Date>,
    pub pressure_ulcer_risk_actioned: String,
    pub vte_risk_done: String,
    pub vte_risk_level: String,
    #[validate(custom(function = "plausible_date"))]
    pub vte_risk_assessed_on: Option<Date>,
    pub vte_risk_actioned: String,
    pub nutrition_risk_done: String,
    pub nutrition_risk_level: String,
    #[validate(custom(function = "plausible_date"))]
    pub nutrition_risk_assessed_on: Option<Date>,
    pub nutrition_risk_actioned: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO nursing_care_plans (patient_id, clinician_id, nurse_name, \
            nurse_role, nmc_number, authored_at, care_setting, plan_type, model_used, \
            patient_identifier, patient_name, date_of_birth, sex, ward_location, \
            handover_note, review_date, falls_risk_done, falls_risk_level, \
            falls_risk_assessed_on, falls_risk_actioned, pressure_ulcer_risk_done, \
            pressure_ulcer_risk_level, pressure_ulcer_risk_assessed_on, \
            pressure_ulcer_risk_actioned, vte_risk_done, vte_risk_level, \
            vte_risk_assessed_on, vte_risk_actioned, nutrition_risk_done, \
            nutrition_risk_level, nutrition_risk_assessed_on, nutrition_risk_actioned) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, \
            $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, \
            $31, $32) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.nurse_name)
        .bind(&self.nurse_role)
        .bind(&self.nmc_number)
        .bind(self.authored_at)
        .bind(&self.care_setting)
        .bind(&self.plan_type)
        .bind(&self.model_used)
        .bind(&self.patient_identifier)
        .bind(&self.patient_name)
        .bind(self.date_of_birth)
        .bind(&self.sex)
        .bind(&self.ward_location)
        .bind(&self.handover_note)
        .bind(self.review_date)
        .bind(&self.falls_risk_done)
        .bind(&self.falls_risk_level)
        .bind(self.falls_risk_assessed_on)
        .bind(&self.falls_risk_actioned)
        .bind(&self.pressure_ulcer_risk_done)
        .bind(&self.pressure_ulcer_risk_level)
        .bind(self.pressure_ulcer_risk_assessed_on)
        .bind(&self.pressure_ulcer_risk_actioned)
        .bind(&self.vte_risk_done)
        .bind(&self.vte_risk_level)
        .bind(self.vte_risk_assessed_on)
        .bind(&self.vte_risk_actioned)
        .bind(&self.nutrition_risk_done)
        .bind(&self.nutrition_risk_level)
        .bind(self.nutrition_risk_assessed_on)
        .bind(&self.nutrition_risk_actioned)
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
            "UPDATE nursing_care_plans SET patient_id = $2, clinician_id = $3, nurse_name \
            = $4, nurse_role = $5, nmc_number = $6, authored_at = $7, care_setting = $8, \
            plan_type = $9, model_used = $10, patient_identifier = $11, patient_name = \
            $12, date_of_birth = $13, sex = $14, ward_location = $15, handover_note = \
            $16, review_date = $17, falls_risk_done = $18, falls_risk_level = $19, \
            falls_risk_assessed_on = $20, falls_risk_actioned = $21, \
            pressure_ulcer_risk_done = $22, pressure_ulcer_risk_level = $23, \
            pressure_ulcer_risk_assessed_on = $24, pressure_ulcer_risk_actioned = $25, \
            vte_risk_done = $26, vte_risk_level = $27, vte_risk_assessed_on = $28, \
            vte_risk_actioned = $29, nutrition_risk_done = $30, nutrition_risk_level = \
            $31, nutrition_risk_assessed_on = $32, nutrition_risk_actioned = $33, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($34::timestamptz IS NULL OR updated_at = $34) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.nurse_name)
        .bind(&self.nurse_role)
        .bind(&self.nmc_number)
        .bind(self.authored_at)
        .bind(&self.care_setting)
        .bind(&self.plan_type)
        .bind(&self.model_used)
        .bind(&self.patient_identifier)
        .bind(&self.patient_name)
        .bind(self.date_of_birth)
        .bind(&self.sex)
        .bind(&self.ward_location)
        .bind(&self.handover_note)
        .bind(self.review_date)
        .bind(&self.falls_risk_done)
        .bind(&self.falls_risk_level)
        .bind(self.falls_risk_assessed_on)
        .bind(&self.falls_risk_actioned)
        .bind(&self.pressure_ulcer_risk_done)
        .bind(&self.pressure_ulcer_risk_level)
        .bind(self.pressure_ulcer_risk_assessed_on)
        .bind(&self.pressure_ulcer_risk_actioned)
        .bind(&self.vte_risk_done)
        .bind(&self.vte_risk_level)
        .bind(self.vte_risk_assessed_on)
        .bind(&self.vte_risk_actioned)
        .bind(&self.nutrition_risk_done)
        .bind(&self.nutrition_risk_level)
        .bind(self.nutrition_risk_assessed_on)
        .bind(&self.nutrition_risk_actioned)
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
    pub nurse_name: PatchValue<String>,
    #[serde(default)]
    pub nurse_role: PatchValue<String>,
    #[serde(default)]
    pub nmc_number: PatchValue<String>,
    #[serde(default)]
    pub authored_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub plan_type: PatchValue<String>,
    #[serde(default)]
    pub model_used: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub patient_name: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchNullable<Date>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub ward_location: PatchValue<String>,
    #[serde(default)]
    pub handover_note: PatchValue<String>,
    #[serde(default)]
    pub review_date: PatchNullable<Date>,
    #[serde(default)]
    pub falls_risk_done: PatchValue<String>,
    #[serde(default)]
    pub falls_risk_level: PatchValue<String>,
    #[serde(default)]
    pub falls_risk_assessed_on: PatchNullable<Date>,
    #[serde(default)]
    pub falls_risk_actioned: PatchValue<String>,
    #[serde(default)]
    pub pressure_ulcer_risk_done: PatchValue<String>,
    #[serde(default)]
    pub pressure_ulcer_risk_level: PatchValue<String>,
    #[serde(default)]
    pub pressure_ulcer_risk_assessed_on: PatchNullable<Date>,
    #[serde(default)]
    pub pressure_ulcer_risk_actioned: PatchValue<String>,
    #[serde(default)]
    pub vte_risk_done: PatchValue<String>,
    #[serde(default)]
    pub vte_risk_level: PatchValue<String>,
    #[serde(default)]
    pub vte_risk_assessed_on: PatchNullable<Date>,
    #[serde(default)]
    pub vte_risk_actioned: PatchValue<String>,
    #[serde(default)]
    pub nutrition_risk_done: PatchValue<String>,
    #[serde(default)]
    pub nutrition_risk_level: PatchValue<String>,
    #[serde(default)]
    pub nutrition_risk_assessed_on: PatchNullable<Date>,
    #[serde(default)]
    pub nutrition_risk_actioned: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            nurse_name: self.nurse_name.apply(current.nurse_name),
            nurse_role: self.nurse_role.apply(current.nurse_role),
            nmc_number: self.nmc_number.apply(current.nmc_number),
            authored_at: self.authored_at.apply(current.authored_at),
            care_setting: self.care_setting.apply(current.care_setting),
            plan_type: self.plan_type.apply(current.plan_type),
            model_used: self.model_used.apply(current.model_used),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            patient_name: self.patient_name.apply(current.patient_name),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            sex: self.sex.apply(current.sex),
            ward_location: self.ward_location.apply(current.ward_location),
            handover_note: self.handover_note.apply(current.handover_note),
            review_date: self.review_date.apply(current.review_date),
            falls_risk_done: self.falls_risk_done.apply(current.falls_risk_done),
            falls_risk_level: self.falls_risk_level.apply(current.falls_risk_level),
            falls_risk_assessed_on: self.falls_risk_assessed_on.apply(current.falls_risk_assessed_on),
            falls_risk_actioned: self.falls_risk_actioned.apply(current.falls_risk_actioned),
            pressure_ulcer_risk_done: self.pressure_ulcer_risk_done.apply(current.pressure_ulcer_risk_done),
            pressure_ulcer_risk_level: self.pressure_ulcer_risk_level.apply(current.pressure_ulcer_risk_level),
            pressure_ulcer_risk_assessed_on: self.pressure_ulcer_risk_assessed_on.apply(current.pressure_ulcer_risk_assessed_on),
            pressure_ulcer_risk_actioned: self.pressure_ulcer_risk_actioned.apply(current.pressure_ulcer_risk_actioned),
            vte_risk_done: self.vte_risk_done.apply(current.vte_risk_done),
            vte_risk_level: self.vte_risk_level.apply(current.vte_risk_level),
            vte_risk_assessed_on: self.vte_risk_assessed_on.apply(current.vte_risk_assessed_on),
            vte_risk_actioned: self.vte_risk_actioned.apply(current.vte_risk_actioned),
            nutrition_risk_done: self.nutrition_risk_done.apply(current.nutrition_risk_done),
            nutrition_risk_level: self.nutrition_risk_level.apply(current.nutrition_risk_level),
            nutrition_risk_assessed_on: self.nutrition_risk_assessed_on.apply(current.nutrition_risk_assessed_on),
            nutrition_risk_actioned: self.nutrition_risk_actioned.apply(current.nutrition_risk_actioned),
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
        .prefix("api/nursing-care-plan/nursing_care_plans/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
