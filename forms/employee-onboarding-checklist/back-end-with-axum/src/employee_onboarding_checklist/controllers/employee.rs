//! Employee module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::employees::Model;
use crate::support::validation::{plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Given name.
    pub given_name: String,
    /// Family name.
    pub family_name: String,
    /// Date of birth.
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Date,
    /// Nhs number.
    pub nhs_number: Option<String>,
    /// Email.
    pub email: String,
    /// Phone.
    pub phone: String,
    /// Job title.
    pub job_title: String,
    /// Department.
    pub department: String,
    /// Start date.
    #[validate(custom(function = "plausible_date"))]
    pub start_date: Option<Date>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO employees (given_name, family_name, date_of_birth, nhs_number, \
            email, phone, job_title, department, start_date) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8, $9) RETURNING *",
        )
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(self.date_of_birth)
        .bind(&self.nhs_number)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.job_title)
        .bind(&self.department)
        .bind(self.start_date)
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
            "UPDATE employees SET given_name = $2, family_name = $3, date_of_birth = $4, \
            nhs_number = $5, email = $6, phone = $7, job_title = $8, department = $9, \
            start_date = $10, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) \
            RETURNING *",
        )
        .bind(id)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(self.date_of_birth)
        .bind(&self.nhs_number)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.job_title)
        .bind(&self.department)
        .bind(self.start_date)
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
    pub given_name: PatchValue<String>,
    #[serde(default)]
    pub family_name: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchValue<Date>,
    #[serde(default)]
    pub nhs_number: PatchNullable<String>,
    #[serde(default)]
    pub email: PatchValue<String>,
    #[serde(default)]
    pub phone: PatchValue<String>,
    #[serde(default)]
    pub job_title: PatchValue<String>,
    #[serde(default)]
    pub department: PatchValue<String>,
    #[serde(default)]
    pub start_date: PatchNullable<Date>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            given_name: self.given_name.apply(current.given_name),
            family_name: self.family_name.apply(current.family_name),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            nhs_number: self.nhs_number.apply(current.nhs_number),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            job_title: self.job_title.apply(current.job_title),
            department: self.department.apply(current.department),
            start_date: self.start_date.apply(current.start_date),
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
        .prefix("api/employee-onboarding-checklist/employees/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
