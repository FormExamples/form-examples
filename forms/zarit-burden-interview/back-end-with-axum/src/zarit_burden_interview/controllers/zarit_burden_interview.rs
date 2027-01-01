#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::zarit_burden_interviews::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub practitioner_name: String,
    pub practitioner_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub instrument_form: String,
    pub carer_identifier: String,
    pub carer_relationship: String,
    pub carer_co_resident: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub care_hours_per_week: Option<f64>,
    pub recipient_identifier: String,
    pub recipient_condition: String,
    pub item_1: Option<i32>,
    pub item_2: Option<i32>,
    pub item_3: Option<i32>,
    pub item_4: Option<i32>,
    pub item_5: Option<i32>,
    pub item_6: Option<i32>,
    pub item_7: Option<i32>,
    pub item_8: Option<i32>,
    pub item_9: Option<i32>,
    pub item_10: Option<i32>,
    pub item_11: Option<i32>,
    pub item_12: Option<i32>,
    pub item_13: Option<i32>,
    pub item_14: Option<i32>,
    pub item_15: Option<i32>,
    pub item_16: Option<i32>,
    pub item_17: Option<i32>,
    pub item_18: Option<i32>,
    pub item_19: Option<i32>,
    pub item_20: Option<i32>,
    pub item_21: Option<i32>,
    pub item_22: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO zarit_burden_interviews (patient_id, clinician_id, practitioner_name, \
            practitioner_role, assessed_at, care_setting, instrument_form, carer_identifier, \
            carer_relationship, carer_co_resident, care_hours_per_week, recipient_identifier, \
            recipient_condition, item_1, item_2, item_3, item_4, item_5, item_6, item_7, \
            item_8, item_9, item_10, item_11, item_12, item_13, item_14, item_15, item_16, \
            item_17, item_18, item_19, item_20, item_21, item_22, clinical_note) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, \
            $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, \
            $36) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.practitioner_name)
        .bind(&self.practitioner_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.instrument_form)
        .bind(&self.carer_identifier)
        .bind(&self.carer_relationship)
        .bind(&self.carer_co_resident)
        .bind(self.care_hours_per_week)
        .bind(&self.recipient_identifier)
        .bind(&self.recipient_condition)
        .bind(self.item_1)
        .bind(self.item_2)
        .bind(self.item_3)
        .bind(self.item_4)
        .bind(self.item_5)
        .bind(self.item_6)
        .bind(self.item_7)
        .bind(self.item_8)
        .bind(self.item_9)
        .bind(self.item_10)
        .bind(self.item_11)
        .bind(self.item_12)
        .bind(self.item_13)
        .bind(self.item_14)
        .bind(self.item_15)
        .bind(self.item_16)
        .bind(self.item_17)
        .bind(self.item_18)
        .bind(self.item_19)
        .bind(self.item_20)
        .bind(self.item_21)
        .bind(self.item_22)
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
            "UPDATE zarit_burden_interviews SET patient_id = $2, clinician_id = $3, \
            practitioner_name = $4, practitioner_role = $5, assessed_at = $6, \
            care_setting = $7, instrument_form = $8, carer_identifier = $9, \
            carer_relationship = $10, carer_co_resident = $11, care_hours_per_week = \
            $12, recipient_identifier = $13, recipient_condition = $14, item_1 = $15, \
            item_2 = $16, item_3 = $17, item_4 = $18, item_5 = $19, item_6 = $20, item_7 \
            = $21, item_8 = $22, item_9 = $23, item_10 = $24, item_11 = $25, item_12 = \
            $26, item_13 = $27, item_14 = $28, item_15 = $29, item_16 = $30, item_17 = \
            $31, item_18 = $32, item_19 = $33, item_20 = $34, item_21 = $35, item_22 = \
            $36, clinical_note = $37, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($38::timestamptz IS NULL OR updated_at = $38) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.practitioner_name)
        .bind(&self.practitioner_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.instrument_form)
        .bind(&self.carer_identifier)
        .bind(&self.carer_relationship)
        .bind(&self.carer_co_resident)
        .bind(self.care_hours_per_week)
        .bind(&self.recipient_identifier)
        .bind(&self.recipient_condition)
        .bind(self.item_1)
        .bind(self.item_2)
        .bind(self.item_3)
        .bind(self.item_4)
        .bind(self.item_5)
        .bind(self.item_6)
        .bind(self.item_7)
        .bind(self.item_8)
        .bind(self.item_9)
        .bind(self.item_10)
        .bind(self.item_11)
        .bind(self.item_12)
        .bind(self.item_13)
        .bind(self.item_14)
        .bind(self.item_15)
        .bind(self.item_16)
        .bind(self.item_17)
        .bind(self.item_18)
        .bind(self.item_19)
        .bind(self.item_20)
        .bind(self.item_21)
        .bind(self.item_22)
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
    pub practitioner_name: PatchValue<String>,
    #[serde(default)]
    pub practitioner_role: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub instrument_form: PatchValue<String>,
    #[serde(default)]
    pub carer_identifier: PatchValue<String>,
    #[serde(default)]
    pub carer_relationship: PatchValue<String>,
    #[serde(default)]
    pub carer_co_resident: PatchValue<String>,
    #[serde(default)]
    pub care_hours_per_week: PatchNullable<f64>,
    #[serde(default)]
    pub recipient_identifier: PatchValue<String>,
    #[serde(default)]
    pub recipient_condition: PatchValue<String>,
    #[serde(default)]
    pub item_1: PatchNullable<i32>,
    #[serde(default)]
    pub item_2: PatchNullable<i32>,
    #[serde(default)]
    pub item_3: PatchNullable<i32>,
    #[serde(default)]
    pub item_4: PatchNullable<i32>,
    #[serde(default)]
    pub item_5: PatchNullable<i32>,
    #[serde(default)]
    pub item_6: PatchNullable<i32>,
    #[serde(default)]
    pub item_7: PatchNullable<i32>,
    #[serde(default)]
    pub item_8: PatchNullable<i32>,
    #[serde(default)]
    pub item_9: PatchNullable<i32>,
    #[serde(default)]
    pub item_10: PatchNullable<i32>,
    #[serde(default)]
    pub item_11: PatchNullable<i32>,
    #[serde(default)]
    pub item_12: PatchNullable<i32>,
    #[serde(default)]
    pub item_13: PatchNullable<i32>,
    #[serde(default)]
    pub item_14: PatchNullable<i32>,
    #[serde(default)]
    pub item_15: PatchNullable<i32>,
    #[serde(default)]
    pub item_16: PatchNullable<i32>,
    #[serde(default)]
    pub item_17: PatchNullable<i32>,
    #[serde(default)]
    pub item_18: PatchNullable<i32>,
    #[serde(default)]
    pub item_19: PatchNullable<i32>,
    #[serde(default)]
    pub item_20: PatchNullable<i32>,
    #[serde(default)]
    pub item_21: PatchNullable<i32>,
    #[serde(default)]
    pub item_22: PatchNullable<i32>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            practitioner_name: self.practitioner_name.apply(current.practitioner_name),
            practitioner_role: self.practitioner_role.apply(current.practitioner_role),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            instrument_form: self.instrument_form.apply(current.instrument_form),
            carer_identifier: self.carer_identifier.apply(current.carer_identifier),
            carer_relationship: self.carer_relationship.apply(current.carer_relationship),
            carer_co_resident: self.carer_co_resident.apply(current.carer_co_resident),
            care_hours_per_week: self.care_hours_per_week.apply(current.care_hours_per_week),
            recipient_identifier: self.recipient_identifier.apply(current.recipient_identifier),
            recipient_condition: self.recipient_condition.apply(current.recipient_condition),
            item_1: self.item_1.apply(current.item_1),
            item_2: self.item_2.apply(current.item_2),
            item_3: self.item_3.apply(current.item_3),
            item_4: self.item_4.apply(current.item_4),
            item_5: self.item_5.apply(current.item_5),
            item_6: self.item_6.apply(current.item_6),
            item_7: self.item_7.apply(current.item_7),
            item_8: self.item_8.apply(current.item_8),
            item_9: self.item_9.apply(current.item_9),
            item_10: self.item_10.apply(current.item_10),
            item_11: self.item_11.apply(current.item_11),
            item_12: self.item_12.apply(current.item_12),
            item_13: self.item_13.apply(current.item_13),
            item_14: self.item_14.apply(current.item_14),
            item_15: self.item_15.apply(current.item_15),
            item_16: self.item_16.apply(current.item_16),
            item_17: self.item_17.apply(current.item_17),
            item_18: self.item_18.apply(current.item_18),
            item_19: self.item_19.apply(current.item_19),
            item_20: self.item_20.apply(current.item_20),
            item_21: self.item_21.apply(current.item_21),
            item_22: self.item_22.apply(current.item_22),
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
        .prefix("api/zarit-burden-interview/zarit_burden_interviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
