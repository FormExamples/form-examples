//! Eye prescription module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::eye_prescriptions::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Patient id.
    pub patient_id: Uuid,
    /// Prescriber id.
    pub prescriber_id: Uuid,
    /// Status.
    pub status: String,
    /// Examination date.
    #[validate(custom(function = "plausible_date"))]
    pub examination_date: Date,
    /// Examination time.
    pub examination_time: Option<Time>,
    /// Issue date.
    #[validate(custom(function = "plausible_date"))]
    pub issue_date: Date,
    /// Expiry date.
    #[validate(custom(function = "plausible_date"))]
    pub expiry_date: Date,
    /// Reason for sight test.
    pub reason_for_sight_test: String,
    /// Prior prescription on file.
    pub prior_prescription_on_file: bool,
    /// Prior prescription date.
    #[validate(custom(function = "plausible_date"))]
    pub prior_prescription_date: Option<Date>,
    /// Notes.
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO eye_prescriptions (patient_id, prescriber_id, status, \
            examination_date, examination_time, issue_date, expiry_date, \
            reason_for_sight_test, prior_prescription_on_file, prior_prescription_date, \
            notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.prescriber_id)
        .bind(&self.status)
        .bind(self.examination_date)
        .bind(self.examination_time)
        .bind(self.issue_date)
        .bind(self.expiry_date)
        .bind(&self.reason_for_sight_test)
        .bind(self.prior_prescription_on_file)
        .bind(self.prior_prescription_date)
        .bind(&self.notes)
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
            "UPDATE eye_prescriptions SET patient_id = $2, prescriber_id = $3, status = \
            $4, examination_date = $5, examination_time = $6, issue_date = $7, \
            expiry_date = $8, reason_for_sight_test = $9, prior_prescription_on_file = \
            $10, prior_prescription_date = $11, notes = $12, updated_at = now() WHERE id \
            = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.prescriber_id)
        .bind(&self.status)
        .bind(self.examination_date)
        .bind(self.examination_time)
        .bind(self.issue_date)
        .bind(self.expiry_date)
        .bind(&self.reason_for_sight_test)
        .bind(self.prior_prescription_on_file)
        .bind(self.prior_prescription_date)
        .bind(&self.notes)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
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
    pub prescriber_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub examination_date: PatchValue<Date>,
    #[serde(default)]
    pub examination_time: PatchNullable<Time>,
    #[serde(default)]
    pub issue_date: PatchValue<Date>,
    #[serde(default)]
    pub expiry_date: PatchValue<Date>,
    #[serde(default)]
    pub reason_for_sight_test: PatchValue<String>,
    #[serde(default)]
    pub prior_prescription_on_file: PatchValue<bool>,
    #[serde(default)]
    pub prior_prescription_date: PatchNullable<Date>,
    #[serde(default)]
    pub notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            prescriber_id: self.prescriber_id.apply(current.prescriber_id),
            status: self.status.apply(current.status),
            examination_date: self.examination_date.apply(current.examination_date),
            examination_time: self.examination_time.apply(current.examination_time),
            issue_date: self.issue_date.apply(current.issue_date),
            expiry_date: self.expiry_date.apply(current.expiry_date),
            reason_for_sight_test: self.reason_for_sight_test.apply(current.reason_for_sight_test),
            prior_prescription_on_file: self.prior_prescription_on_file.apply(current.prior_prescription_on_file),
            prior_prescription_date: self.prior_prescription_date.apply(current.prior_prescription_date),
            notes: self.notes.apply(current.notes),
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

/// Update.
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

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/eye-prescription/eye_prescriptions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
