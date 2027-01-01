#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::casualty_card_dispositions::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub disposition: String,
    #[validate(length(max = TEXT_MAX))]
    pub admitting_specialty: String,
    #[validate(length(max = TEXT_MAX))]
    pub admitting_consultant: String,
    #[validate(length(max = TEXT_MAX))]
    pub ward: String,
    #[validate(length(max = TEXT_MAX))]
    pub level_of_care: String,
    #[validate(length(max = TEXT_MAX))]
    pub discharge_diagnosis: String,
    #[validate(length(max = TEXT_MAX))]
    pub discharge_medications: String,
    #[validate(length(max = TEXT_MAX))]
    pub discharge_instructions: String,
    #[validate(length(max = TEXT_MAX))]
    pub follow_up: String,
    #[validate(length(max = TEXT_MAX))]
    pub return_precautions: String,
    #[validate(length(max = TEXT_MAX))]
    pub receiving_hospital: String,
    #[validate(length(max = TEXT_MAX))]
    pub reason_for_transfer: String,
    #[validate(length(max = TEXT_MAX))]
    pub mode_of_transfer: String,
    pub discharge_time: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub total_time_in_department: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO casualty_card_dispositions (casualty_card_id, disposition, \
            admitting_specialty, admitting_consultant, ward, level_of_care, \
            discharge_diagnosis, discharge_medications, discharge_instructions, \
            follow_up, return_precautions, receiving_hospital, reason_for_transfer, \
            mode_of_transfer, discharge_time, total_time_in_department) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(&self.disposition)
        .bind(&self.admitting_specialty)
        .bind(&self.admitting_consultant)
        .bind(&self.ward)
        .bind(&self.level_of_care)
        .bind(&self.discharge_diagnosis)
        .bind(&self.discharge_medications)
        .bind(&self.discharge_instructions)
        .bind(&self.follow_up)
        .bind(&self.return_precautions)
        .bind(&self.receiving_hospital)
        .bind(&self.reason_for_transfer)
        .bind(&self.mode_of_transfer)
        .bind(self.discharge_time)
        .bind(&self.total_time_in_department)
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
            "UPDATE casualty_card_dispositions SET casualty_card_id = $2, disposition = \
            $3, admitting_specialty = $4, admitting_consultant = $5, ward = $6, \
            level_of_care = $7, discharge_diagnosis = $8, discharge_medications = $9, \
            discharge_instructions = $10, follow_up = $11, return_precautions = $12, \
            receiving_hospital = $13, reason_for_transfer = $14, mode_of_transfer = $15, \
            discharge_time = $16, total_time_in_department = $17, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(&self.disposition)
        .bind(&self.admitting_specialty)
        .bind(&self.admitting_consultant)
        .bind(&self.ward)
        .bind(&self.level_of_care)
        .bind(&self.discharge_diagnosis)
        .bind(&self.discharge_medications)
        .bind(&self.discharge_instructions)
        .bind(&self.follow_up)
        .bind(&self.return_precautions)
        .bind(&self.receiving_hospital)
        .bind(&self.reason_for_transfer)
        .bind(&self.mode_of_transfer)
        .bind(self.discharge_time)
        .bind(&self.total_time_in_department)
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
    pub casualty_card_id: PatchValue<Uuid>,
    #[serde(default)]
    pub disposition: PatchValue<String>,
    #[serde(default)]
    pub admitting_specialty: PatchValue<String>,
    #[serde(default)]
    pub admitting_consultant: PatchValue<String>,
    #[serde(default)]
    pub ward: PatchValue<String>,
    #[serde(default)]
    pub level_of_care: PatchValue<String>,
    #[serde(default)]
    pub discharge_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub discharge_medications: PatchValue<String>,
    #[serde(default)]
    pub discharge_instructions: PatchValue<String>,
    #[serde(default)]
    pub follow_up: PatchValue<String>,
    #[serde(default)]
    pub return_precautions: PatchValue<String>,
    #[serde(default)]
    pub receiving_hospital: PatchValue<String>,
    #[serde(default)]
    pub reason_for_transfer: PatchValue<String>,
    #[serde(default)]
    pub mode_of_transfer: PatchValue<String>,
    #[serde(default)]
    pub discharge_time: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub total_time_in_department: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            disposition: self.disposition.apply(current.disposition),
            admitting_specialty: self.admitting_specialty.apply(current.admitting_specialty),
            admitting_consultant: self.admitting_consultant.apply(current.admitting_consultant),
            ward: self.ward.apply(current.ward),
            level_of_care: self.level_of_care.apply(current.level_of_care),
            discharge_diagnosis: self.discharge_diagnosis.apply(current.discharge_diagnosis),
            discharge_medications: self.discharge_medications.apply(current.discharge_medications),
            discharge_instructions: self.discharge_instructions.apply(current.discharge_instructions),
            follow_up: self.follow_up.apply(current.follow_up),
            return_precautions: self.return_precautions.apply(current.return_precautions),
            receiving_hospital: self.receiving_hospital.apply(current.receiving_hospital),
            reason_for_transfer: self.reason_for_transfer.apply(current.reason_for_transfer),
            mode_of_transfer: self.mode_of_transfer.apply(current.mode_of_transfer),
            discharge_time: self.discharge_time.apply(current.discharge_time),
            total_time_in_department: self.total_time_in_department.apply(current.total_time_in_department),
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
        .prefix("api/casualty-card-form/casualty_card_dispositions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
