#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::gds15_depressions::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub q1_satisfied: String,
    pub q2_dropped_activities: String,
    pub q3_life_empty: String,
    pub q4_often_bored: String,
    pub q5_good_spirits: String,
    pub q6_afraid_bad: String,
    pub q7_feel_happy: String,
    pub q8_feel_helpless: String,
    pub q9_stay_home: String,
    pub q10_memory_problems: String,
    pub q11_wonderful_alive: String,
    pub q12_feel_worthless: String,
    pub q13_full_of_energy: String,
    pub q14_hopeless: String,
    pub q15_others_better_off: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO gds15_depressions (status, patient_identifier, assessed_at, care_setting, q1_satisfied, q2_dropped_activities, q3_life_empty, q4_often_bored, q5_good_spirits, q6_afraid_bad, q7_feel_happy, q8_feel_helpless, q9_stay_home, q10_memory_problems, q11_wonderful_alive, q12_feel_worthless, q13_full_of_energy, q14_hopeless, q15_others_better_off, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.q1_satisfied)
        .bind(&self.q2_dropped_activities)
        .bind(&self.q3_life_empty)
        .bind(&self.q4_often_bored)
        .bind(&self.q5_good_spirits)
        .bind(&self.q6_afraid_bad)
        .bind(&self.q7_feel_happy)
        .bind(&self.q8_feel_helpless)
        .bind(&self.q9_stay_home)
        .bind(&self.q10_memory_problems)
        .bind(&self.q11_wonderful_alive)
        .bind(&self.q12_feel_worthless)
        .bind(&self.q13_full_of_energy)
        .bind(&self.q14_hopeless)
        .bind(&self.q15_others_better_off)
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
            "UPDATE gds15_depressions SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, q1_satisfied = $6, q2_dropped_activities = $7, q3_life_empty = $8, q4_often_bored = $9, q5_good_spirits = $10, q6_afraid_bad = $11, q7_feel_happy = $12, q8_feel_helpless = $13, q9_stay_home = $14, q10_memory_problems = $15, q11_wonderful_alive = $16, q12_feel_worthless = $17, q13_full_of_energy = $18, q14_hopeless = $19, q15_others_better_off = $20, clinical_notes = $21, patient_id = $22, clinician_id = $23, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($24::timestamptz IS NULL OR updated_at = $24) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.q1_satisfied)
        .bind(&self.q2_dropped_activities)
        .bind(&self.q3_life_empty)
        .bind(&self.q4_often_bored)
        .bind(&self.q5_good_spirits)
        .bind(&self.q6_afraid_bad)
        .bind(&self.q7_feel_happy)
        .bind(&self.q8_feel_helpless)
        .bind(&self.q9_stay_home)
        .bind(&self.q10_memory_problems)
        .bind(&self.q11_wonderful_alive)
        .bind(&self.q12_feel_worthless)
        .bind(&self.q13_full_of_energy)
        .bind(&self.q14_hopeless)
        .bind(&self.q15_others_better_off)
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
    pub q1_satisfied: PatchValue<String>,
    #[serde(default)]
    pub q2_dropped_activities: PatchValue<String>,
    #[serde(default)]
    pub q3_life_empty: PatchValue<String>,
    #[serde(default)]
    pub q4_often_bored: PatchValue<String>,
    #[serde(default)]
    pub q5_good_spirits: PatchValue<String>,
    #[serde(default)]
    pub q6_afraid_bad: PatchValue<String>,
    #[serde(default)]
    pub q7_feel_happy: PatchValue<String>,
    #[serde(default)]
    pub q8_feel_helpless: PatchValue<String>,
    #[serde(default)]
    pub q9_stay_home: PatchValue<String>,
    #[serde(default)]
    pub q10_memory_problems: PatchValue<String>,
    #[serde(default)]
    pub q11_wonderful_alive: PatchValue<String>,
    #[serde(default)]
    pub q12_feel_worthless: PatchValue<String>,
    #[serde(default)]
    pub q13_full_of_energy: PatchValue<String>,
    #[serde(default)]
    pub q14_hopeless: PatchValue<String>,
    #[serde(default)]
    pub q15_others_better_off: PatchValue<String>,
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
            q1_satisfied: self.q1_satisfied.apply(current.q1_satisfied),
            q2_dropped_activities: self.q2_dropped_activities.apply(current.q2_dropped_activities),
            q3_life_empty: self.q3_life_empty.apply(current.q3_life_empty),
            q4_often_bored: self.q4_often_bored.apply(current.q4_often_bored),
            q5_good_spirits: self.q5_good_spirits.apply(current.q5_good_spirits),
            q6_afraid_bad: self.q6_afraid_bad.apply(current.q6_afraid_bad),
            q7_feel_happy: self.q7_feel_happy.apply(current.q7_feel_happy),
            q8_feel_helpless: self.q8_feel_helpless.apply(current.q8_feel_helpless),
            q9_stay_home: self.q9_stay_home.apply(current.q9_stay_home),
            q10_memory_problems: self.q10_memory_problems.apply(current.q10_memory_problems),
            q11_wonderful_alive: self.q11_wonderful_alive.apply(current.q11_wonderful_alive),
            q12_feel_worthless: self.q12_feel_worthless.apply(current.q12_feel_worthless),
            q13_full_of_energy: self.q13_full_of_energy.apply(current.q13_full_of_energy),
            q14_hopeless: self.q14_hopeless.apply(current.q14_hopeless),
            q15_others_better_off: self.q15_others_better_off.apply(current.q15_others_better_off),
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
        .prefix("api/geriatric-depression-scale-15/gds15_depressions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
