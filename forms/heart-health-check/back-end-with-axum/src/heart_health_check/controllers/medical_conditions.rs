#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_conditions::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub has_diabetes: String,
    pub has_atrial_fibrillation: String,
    pub has_rheumatoid_arthritis: String,
    pub has_chronic_kidney_disease: String,
    pub has_migraine: String,
    pub has_severe_mental_illness: String,
    pub has_erectile_dysfunction: String,
    pub on_atypical_antipsychotic: String,
    pub on_corticosteroids: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medical_conditions (assessment_id, has_diabetes, \
            has_atrial_fibrillation, has_rheumatoid_arthritis, \
            has_chronic_kidney_disease, has_migraine, has_severe_mental_illness, \
            has_erectile_dysfunction, on_atypical_antipsychotic, on_corticosteroids) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.has_diabetes)
        .bind(&self.has_atrial_fibrillation)
        .bind(&self.has_rheumatoid_arthritis)
        .bind(&self.has_chronic_kidney_disease)
        .bind(&self.has_migraine)
        .bind(&self.has_severe_mental_illness)
        .bind(&self.has_erectile_dysfunction)
        .bind(&self.on_atypical_antipsychotic)
        .bind(&self.on_corticosteroids)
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
            "UPDATE medical_conditions SET assessment_id = $2, has_diabetes = $3, \
            has_atrial_fibrillation = $4, has_rheumatoid_arthritis = $5, \
            has_chronic_kidney_disease = $6, has_migraine = $7, \
            has_severe_mental_illness = $8, has_erectile_dysfunction = $9, \
            on_atypical_antipsychotic = $10, on_corticosteroids = $11, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.has_diabetes)
        .bind(&self.has_atrial_fibrillation)
        .bind(&self.has_rheumatoid_arthritis)
        .bind(&self.has_chronic_kidney_disease)
        .bind(&self.has_migraine)
        .bind(&self.has_severe_mental_illness)
        .bind(&self.has_erectile_dysfunction)
        .bind(&self.on_atypical_antipsychotic)
        .bind(&self.on_corticosteroids)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub has_diabetes: PatchValue<String>,
    #[serde(default)]
    pub has_atrial_fibrillation: PatchValue<String>,
    #[serde(default)]
    pub has_rheumatoid_arthritis: PatchValue<String>,
    #[serde(default)]
    pub has_chronic_kidney_disease: PatchValue<String>,
    #[serde(default)]
    pub has_migraine: PatchValue<String>,
    #[serde(default)]
    pub has_severe_mental_illness: PatchValue<String>,
    #[serde(default)]
    pub has_erectile_dysfunction: PatchValue<String>,
    #[serde(default)]
    pub on_atypical_antipsychotic: PatchValue<String>,
    #[serde(default)]
    pub on_corticosteroids: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            has_diabetes: self.has_diabetes.apply(current.has_diabetes),
            has_atrial_fibrillation: self.has_atrial_fibrillation.apply(current.has_atrial_fibrillation),
            has_rheumatoid_arthritis: self.has_rheumatoid_arthritis.apply(current.has_rheumatoid_arthritis),
            has_chronic_kidney_disease: self.has_chronic_kidney_disease.apply(current.has_chronic_kidney_disease),
            has_migraine: self.has_migraine.apply(current.has_migraine),
            has_severe_mental_illness: self.has_severe_mental_illness.apply(current.has_severe_mental_illness),
            has_erectile_dysfunction: self.has_erectile_dysfunction.apply(current.has_erectile_dysfunction),
            on_atypical_antipsychotic: self.on_atypical_antipsychotic.apply(current.on_atypical_antipsychotic),
            on_corticosteroids: self.on_corticosteroids.apply(current.on_corticosteroids),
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
        .prefix("api/heart-health-check/medical_conditions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
