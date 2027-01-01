#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_cancer_histories::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub family_cancer_history: String,
    pub multiple_family_cancers: String,
    pub early_onset_cancer: String,
    pub bilateral_cancer: String,
    pub rare_tumour_types: String,
    #[validate(length(max = TEXT_MAX))]
    pub rare_tumour_details: String,
    pub known_cancer_syndrome: String,
    #[validate(length(max = TEXT_MAX))]
    pub cancer_syndrome_details: String,
    pub cancer_risk_score: Option<i32>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_cancer_histories (assessment_id, \
            family_cancer_history, multiple_family_cancers, early_onset_cancer, \
            bilateral_cancer, rare_tumour_types, rare_tumour_details, \
            known_cancer_syndrome, cancer_syndrome_details, cancer_risk_score) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.family_cancer_history)
        .bind(&self.multiple_family_cancers)
        .bind(&self.early_onset_cancer)
        .bind(&self.bilateral_cancer)
        .bind(&self.rare_tumour_types)
        .bind(&self.rare_tumour_details)
        .bind(&self.known_cancer_syndrome)
        .bind(&self.cancer_syndrome_details)
        .bind(self.cancer_risk_score)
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
            "UPDATE assessment_cancer_histories SET assessment_id = $2, \
            family_cancer_history = $3, multiple_family_cancers = $4, early_onset_cancer \
            = $5, bilateral_cancer = $6, rare_tumour_types = $7, rare_tumour_details = \
            $8, known_cancer_syndrome = $9, cancer_syndrome_details = $10, \
            cancer_risk_score = $11, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.family_cancer_history)
        .bind(&self.multiple_family_cancers)
        .bind(&self.early_onset_cancer)
        .bind(&self.bilateral_cancer)
        .bind(&self.rare_tumour_types)
        .bind(&self.rare_tumour_details)
        .bind(&self.known_cancer_syndrome)
        .bind(&self.cancer_syndrome_details)
        .bind(self.cancer_risk_score)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub family_cancer_history: PatchValue<String>,
    #[serde(default)]
    pub multiple_family_cancers: PatchValue<String>,
    #[serde(default)]
    pub early_onset_cancer: PatchValue<String>,
    #[serde(default)]
    pub bilateral_cancer: PatchValue<String>,
    #[serde(default)]
    pub rare_tumour_types: PatchValue<String>,
    #[serde(default)]
    pub rare_tumour_details: PatchValue<String>,
    #[serde(default)]
    pub known_cancer_syndrome: PatchValue<String>,
    #[serde(default)]
    pub cancer_syndrome_details: PatchValue<String>,
    #[serde(default)]
    pub cancer_risk_score: PatchNullable<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            family_cancer_history: self.family_cancer_history.apply(current.family_cancer_history),
            multiple_family_cancers: self.multiple_family_cancers.apply(current.multiple_family_cancers),
            early_onset_cancer: self.early_onset_cancer.apply(current.early_onset_cancer),
            bilateral_cancer: self.bilateral_cancer.apply(current.bilateral_cancer),
            rare_tumour_types: self.rare_tumour_types.apply(current.rare_tumour_types),
            rare_tumour_details: self.rare_tumour_details.apply(current.rare_tumour_details),
            known_cancer_syndrome: self.known_cancer_syndrome.apply(current.known_cancer_syndrome),
            cancer_syndrome_details: self.cancer_syndrome_details.apply(current.cancer_syndrome_details),
            cancer_risk_score: self.cancer_risk_score.apply(current.cancer_risk_score),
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
        .prefix("api/genetic-assessment/assessment_cancer_histories/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
