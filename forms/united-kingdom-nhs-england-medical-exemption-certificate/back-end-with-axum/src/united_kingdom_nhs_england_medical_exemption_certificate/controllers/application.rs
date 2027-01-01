//! Application module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::applications::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Patient id.
    pub patient_id: Uuid,
    /// Practitioner id.
    pub practitioner_id: Uuid,
    /// Status.
    pub status: String,
    /// Application kind.
    pub application_kind: String,
    /// Previous certificate number.
    pub previous_certificate_number: String,
    /// Previous certificate expiry date.
    #[validate(custom(function = "plausible_date"))]
    pub previous_certificate_expiry_date: Option<Date>,
    /// Completed date.
    #[validate(custom(function = "plausible_date"))]
    pub completed_date: Option<Date>,
    /// Posted date.
    #[validate(custom(function = "plausible_date"))]
    pub posted_date: Option<Date>,
    /// Received by nhsbsa date.
    #[validate(custom(function = "plausible_date"))]
    pub received_by_nhsbsa_date: Option<Date>,
    /// Certificate number.
    pub certificate_number: String,
    /// Valid from.
    #[validate(custom(function = "plausible_date"))]
    pub valid_from: Option<Date>,
    /// Valid until.
    #[validate(custom(function = "plausible_date"))]
    pub valid_until: Option<Date>,
    /// Practitioner signature present.
    pub practitioner_signature_present: String,
    /// Practitioner declaration text.
    #[validate(length(max = TEXT_MAX))]
    pub practitioner_declaration_text: String,
    /// Notes.
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO applications (patient_id, practitioner_id, status, \
            application_kind, previous_certificate_number, \
            previous_certificate_expiry_date, completed_date, posted_date, \
            received_by_nhsbsa_date, certificate_number, valid_from, valid_until, \
            practitioner_signature_present, practitioner_declaration_text, notes) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING \
            *",
        )
        .bind(self.patient_id)
        .bind(self.practitioner_id)
        .bind(&self.status)
        .bind(&self.application_kind)
        .bind(&self.previous_certificate_number)
        .bind(self.previous_certificate_expiry_date)
        .bind(self.completed_date)
        .bind(self.posted_date)
        .bind(self.received_by_nhsbsa_date)
        .bind(&self.certificate_number)
        .bind(self.valid_from)
        .bind(self.valid_until)
        .bind(&self.practitioner_signature_present)
        .bind(&self.practitioner_declaration_text)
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
            "UPDATE applications SET patient_id = $2, practitioner_id = $3, status = $4, \
            application_kind = $5, previous_certificate_number = $6, \
            previous_certificate_expiry_date = $7, completed_date = $8, posted_date = \
            $9, received_by_nhsbsa_date = $10, certificate_number = $11, valid_from = \
            $12, valid_until = $13, practitioner_signature_present = $14, \
            practitioner_declaration_text = $15, notes = $16, updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.practitioner_id)
        .bind(&self.status)
        .bind(&self.application_kind)
        .bind(&self.previous_certificate_number)
        .bind(self.previous_certificate_expiry_date)
        .bind(self.completed_date)
        .bind(self.posted_date)
        .bind(self.received_by_nhsbsa_date)
        .bind(&self.certificate_number)
        .bind(self.valid_from)
        .bind(self.valid_until)
        .bind(&self.practitioner_signature_present)
        .bind(&self.practitioner_declaration_text)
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
    pub practitioner_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub application_kind: PatchValue<String>,
    #[serde(default)]
    pub previous_certificate_number: PatchValue<String>,
    #[serde(default)]
    pub previous_certificate_expiry_date: PatchNullable<Date>,
    #[serde(default)]
    pub completed_date: PatchNullable<Date>,
    #[serde(default)]
    pub posted_date: PatchNullable<Date>,
    #[serde(default)]
    pub received_by_nhsbsa_date: PatchNullable<Date>,
    #[serde(default)]
    pub certificate_number: PatchValue<String>,
    #[serde(default)]
    pub valid_from: PatchNullable<Date>,
    #[serde(default)]
    pub valid_until: PatchNullable<Date>,
    #[serde(default)]
    pub practitioner_signature_present: PatchValue<String>,
    #[serde(default)]
    pub practitioner_declaration_text: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            practitioner_id: self.practitioner_id.apply(current.practitioner_id),
            status: self.status.apply(current.status),
            application_kind: self.application_kind.apply(current.application_kind),
            previous_certificate_number: self.previous_certificate_number.apply(current.previous_certificate_number),
            previous_certificate_expiry_date: self.previous_certificate_expiry_date.apply(current.previous_certificate_expiry_date),
            completed_date: self.completed_date.apply(current.completed_date),
            posted_date: self.posted_date.apply(current.posted_date),
            received_by_nhsbsa_date: self.received_by_nhsbsa_date.apply(current.received_by_nhsbsa_date),
            certificate_number: self.certificate_number.apply(current.certificate_number),
            valid_from: self.valid_from.apply(current.valid_from),
            valid_until: self.valid_until.apply(current.valid_until),
            practitioner_signature_present: self.practitioner_signature_present.apply(current.practitioner_signature_present),
            practitioner_declaration_text: self.practitioner_declaration_text.apply(current.practitioner_declaration_text),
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
        .prefix("api/united-kingdom-nhs-england-medical-exemption-certificate/applications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
