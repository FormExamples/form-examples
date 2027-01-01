#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::phq9_depressions::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub q1_anhedonia: String,
    pub q2_depressed_mood: String,
    pub q3_sleep: String,
    pub q4_fatigue: String,
    pub q5_appetite: String,
    pub q6_guilt: String,
    pub q7_concentration: String,
    pub q8_psychomotor: String,
    pub q9_self_harm: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO phq9_depressions (status, patient_identifier, assessed_at, care_setting, q1_anhedonia, q2_depressed_mood, q3_sleep, q4_fatigue, q5_appetite, q6_guilt, q7_concentration, q8_psychomotor, q9_self_harm, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.q1_anhedonia)
        .bind(&self.q2_depressed_mood)
        .bind(&self.q3_sleep)
        .bind(&self.q4_fatigue)
        .bind(&self.q5_appetite)
        .bind(&self.q6_guilt)
        .bind(&self.q7_concentration)
        .bind(&self.q8_psychomotor)
        .bind(&self.q9_self_harm)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .fetch_one(db)
        .await
    }

    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE phq9_depressions SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, q1_anhedonia = $6, q2_depressed_mood = $7, q3_sleep = $8, q4_fatigue = $9, q5_appetite = $10, q6_guilt = $11, q7_concentration = $12, q8_psychomotor = $13, q9_self_harm = $14, clinical_notes = $15, patient_id = $16, clinician_id = $17, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.q1_anhedonia)
        .bind(&self.q2_depressed_mood)
        .bind(&self.q3_sleep)
        .bind(&self.q4_fatigue)
        .bind(&self.q5_appetite)
        .bind(&self.q6_guilt)
        .bind(&self.q7_concentration)
        .bind(&self.q8_psychomotor)
        .bind(&self.q9_self_harm)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub q1_anhedonia: PatchValue<String>,
    #[serde(default)]
    pub q2_depressed_mood: PatchValue<String>,
    #[serde(default)]
    pub q3_sleep: PatchValue<String>,
    #[serde(default)]
    pub q4_fatigue: PatchValue<String>,
    #[serde(default)]
    pub q5_appetite: PatchValue<String>,
    #[serde(default)]
    pub q6_guilt: PatchValue<String>,
    #[serde(default)]
    pub q7_concentration: PatchValue<String>,
    #[serde(default)]
    pub q8_psychomotor: PatchValue<String>,
    #[serde(default)]
    pub q9_self_harm: PatchValue<String>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            q1_anhedonia: self.q1_anhedonia.apply(current.q1_anhedonia),
            q2_depressed_mood: self.q2_depressed_mood.apply(current.q2_depressed_mood),
            q3_sleep: self.q3_sleep.apply(current.q3_sleep),
            q4_fatigue: self.q4_fatigue.apply(current.q4_fatigue),
            q5_appetite: self.q5_appetite.apply(current.q5_appetite),
            q6_guilt: self.q6_guilt.apply(current.q6_guilt),
            q7_concentration: self.q7_concentration.apply(current.q7_concentration),
            q8_psychomotor: self.q8_psychomotor.apply(current.q8_psychomotor),
            q9_self_harm: self.q9_self_harm.apply(current.q9_self_harm),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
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
        .prefix("api/phq-9-depression-scale/phq9_depressions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
