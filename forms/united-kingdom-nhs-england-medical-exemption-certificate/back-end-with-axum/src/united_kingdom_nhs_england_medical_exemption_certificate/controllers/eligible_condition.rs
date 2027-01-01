//! Eligible condition module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::eligible_conditions::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Code.
    #[validate(length(max = TEXT_MAX))]
    pub code: String,
    /// Label.
    pub label: String,
    /// Description.
    #[validate(length(max = TEXT_MAX))]
    pub description: String,
    /// Requires appliance detail.
    pub requires_appliance_detail: String,
    /// Requires substitution therapy detail.
    pub requires_substitution_therapy_detail: String,
    /// Requires disability attestation.
    pub requires_disability_attestation: String,
    /// Requires cancer detail.
    pub requires_cancer_detail: String,
    /// Excludes diet only diabetes.
    pub excludes_diet_only_diabetes: String,
    /// Snomed ct reference.
    pub snomed_ct_reference: String,
    /// Icd10 reference.
    pub icd10_reference: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO eligible_conditions (code, label, description, \
            requires_appliance_detail, requires_substitution_therapy_detail, \
            requires_disability_attestation, requires_cancer_detail, \
            excludes_diet_only_diabetes, snomed_ct_reference, icd10_reference) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *",
        )
        .bind(&self.code)
        .bind(&self.label)
        .bind(&self.description)
        .bind(&self.requires_appliance_detail)
        .bind(&self.requires_substitution_therapy_detail)
        .bind(&self.requires_disability_attestation)
        .bind(&self.requires_cancer_detail)
        .bind(&self.excludes_diet_only_diabetes)
        .bind(&self.snomed_ct_reference)
        .bind(&self.icd10_reference)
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
            "UPDATE eligible_conditions SET code = $2, label = $3, description = $4, \
            requires_appliance_detail = $5, requires_substitution_therapy_detail = $6, \
            requires_disability_attestation = $7, requires_cancer_detail = $8, \
            excludes_diet_only_diabetes = $9, snomed_ct_reference = $10, icd10_reference \
            = $11, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(&self.code)
        .bind(&self.label)
        .bind(&self.description)
        .bind(&self.requires_appliance_detail)
        .bind(&self.requires_substitution_therapy_detail)
        .bind(&self.requires_disability_attestation)
        .bind(&self.requires_cancer_detail)
        .bind(&self.excludes_diet_only_diabetes)
        .bind(&self.snomed_ct_reference)
        .bind(&self.icd10_reference)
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
    pub code: PatchValue<String>,
    #[serde(default)]
    pub label: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
    #[serde(default)]
    pub requires_appliance_detail: PatchValue<String>,
    #[serde(default)]
    pub requires_substitution_therapy_detail: PatchValue<String>,
    #[serde(default)]
    pub requires_disability_attestation: PatchValue<String>,
    #[serde(default)]
    pub requires_cancer_detail: PatchValue<String>,
    #[serde(default)]
    pub excludes_diet_only_diabetes: PatchValue<String>,
    #[serde(default)]
    pub snomed_ct_reference: PatchValue<String>,
    #[serde(default)]
    pub icd10_reference: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            code: self.code.apply(current.code),
            label: self.label.apply(current.label),
            description: self.description.apply(current.description),
            requires_appliance_detail: self.requires_appliance_detail.apply(current.requires_appliance_detail),
            requires_substitution_therapy_detail: self.requires_substitution_therapy_detail.apply(current.requires_substitution_therapy_detail),
            requires_disability_attestation: self.requires_disability_attestation.apply(current.requires_disability_attestation),
            requires_cancer_detail: self.requires_cancer_detail.apply(current.requires_cancer_detail),
            excludes_diet_only_diabetes: self.excludes_diet_only_diabetes.apply(current.excludes_diet_only_diabetes),
            snomed_ct_reference: self.snomed_ct_reference.apply(current.snomed_ct_reference),
            icd10_reference: self.icd10_reference.apply(current.icd10_reference),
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
        .prefix("api/united-kingdom-nhs-england-medical-exemption-certificate/eligible_conditions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
