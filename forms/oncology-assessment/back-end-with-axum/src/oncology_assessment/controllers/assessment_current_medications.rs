#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_current_medications::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub polypharmacy_concern: String,
    pub drug_interactions_identified: String,
    #[validate(length(max = TEXT_MAX))]
    pub drug_interaction_details: String,
    pub complementary_medicines: String,
    #[validate(length(max = TEXT_MAX))]
    pub complementary_medicine_details: String,
    pub medication_adherence: String,
    #[validate(length(max = TEXT_MAX))]
    pub medications_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_current_medications (assessment_id, \
            polypharmacy_concern, drug_interactions_identified, \
            drug_interaction_details, complementary_medicines, \
            complementary_medicine_details, medication_adherence, medications_notes) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.polypharmacy_concern)
        .bind(&self.drug_interactions_identified)
        .bind(&self.drug_interaction_details)
        .bind(&self.complementary_medicines)
        .bind(&self.complementary_medicine_details)
        .bind(&self.medication_adherence)
        .bind(&self.medications_notes)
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
            "UPDATE assessment_current_medications SET assessment_id = $2, \
            polypharmacy_concern = $3, drug_interactions_identified = $4, \
            drug_interaction_details = $5, complementary_medicines = $6, \
            complementary_medicine_details = $7, medication_adherence = $8, \
            medications_notes = $9, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.polypharmacy_concern)
        .bind(&self.drug_interactions_identified)
        .bind(&self.drug_interaction_details)
        .bind(&self.complementary_medicines)
        .bind(&self.complementary_medicine_details)
        .bind(&self.medication_adherence)
        .bind(&self.medications_notes)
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
    pub polypharmacy_concern: PatchValue<String>,
    #[serde(default)]
    pub drug_interactions_identified: PatchValue<String>,
    #[serde(default)]
    pub drug_interaction_details: PatchValue<String>,
    #[serde(default)]
    pub complementary_medicines: PatchValue<String>,
    #[serde(default)]
    pub complementary_medicine_details: PatchValue<String>,
    #[serde(default)]
    pub medication_adherence: PatchValue<String>,
    #[serde(default)]
    pub medications_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            polypharmacy_concern: self.polypharmacy_concern.apply(current.polypharmacy_concern),
            drug_interactions_identified: self.drug_interactions_identified.apply(current.drug_interactions_identified),
            drug_interaction_details: self.drug_interaction_details.apply(current.drug_interaction_details),
            complementary_medicines: self.complementary_medicines.apply(current.complementary_medicines),
            complementary_medicine_details: self.complementary_medicine_details.apply(current.complementary_medicine_details),
            medication_adherence: self.medication_adherence.apply(current.medication_adherence),
            medications_notes: self.medications_notes.apply(current.medications_notes),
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
        .prefix("api/oncology-assessment/assessment_current_medications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
