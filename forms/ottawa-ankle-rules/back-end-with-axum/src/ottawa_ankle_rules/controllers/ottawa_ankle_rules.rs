#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::ottawa_ankle_rules::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub injured_side: String,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub hours_since_injury: Option<f64>,
    pub age_years: Option<i32>,
    pub sex: String,
    pub assessment_reliable: String,
    pub malleolar_zone_pain: String,
    pub lateral_malleolus_tenderness: String,
    pub medial_malleolus_tenderness: String,
    pub midfoot_zone_pain: String,
    pub fifth_metatarsal_base_tenderness: String,
    pub navicular_tenderness: String,
    pub able_to_bear_weight_immediately: String,
    pub able_to_bear_weight_now: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO ottawa_ankle_rules (status, patient_identifier, assessed_at, \
            care_setting, injured_side, hours_since_injury, age_years, sex, \
            assessment_reliable, malleolar_zone_pain, lateral_malleolus_tenderness, \
            medial_malleolus_tenderness, midfoot_zone_pain, fifth_metatarsal_base_tenderness, \
            navicular_tenderness, able_to_bear_weight_immediately, able_to_bear_weight_now, \
            clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, \
            $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.injured_side)
        .bind(self.hours_since_injury)
        .bind(self.age_years)
        .bind(&self.sex)
        .bind(&self.assessment_reliable)
        .bind(&self.malleolar_zone_pain)
        .bind(&self.lateral_malleolus_tenderness)
        .bind(&self.medial_malleolus_tenderness)
        .bind(&self.midfoot_zone_pain)
        .bind(&self.fifth_metatarsal_base_tenderness)
        .bind(&self.navicular_tenderness)
        .bind(&self.able_to_bear_weight_immediately)
        .bind(&self.able_to_bear_weight_now)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
            "UPDATE ottawa_ankle_rules SET status = $2, patient_identifier = $3, \
            assessed_at = $4, care_setting = $5, injured_side = $6, hours_since_injury = \
            $7, age_years = $8, sex = $9, assessment_reliable = $10, malleolar_zone_pain \
            = $11, lateral_malleolus_tenderness = $12, medial_malleolus_tenderness = \
            $13, midfoot_zone_pain = $14, fifth_metatarsal_base_tenderness = $15, \
            navicular_tenderness = $16, able_to_bear_weight_immediately = $17, \
            able_to_bear_weight_now = $18, clinical_notes = $19, patient_id = $20, \
            clinician_id = $21, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($22::timestamptz IS NULL OR updated_at = $22) \
            RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.injured_side)
        .bind(self.hours_since_injury)
        .bind(self.age_years)
        .bind(&self.sex)
        .bind(&self.assessment_reliable)
        .bind(&self.malleolar_zone_pain)
        .bind(&self.lateral_malleolus_tenderness)
        .bind(&self.medial_malleolus_tenderness)
        .bind(&self.midfoot_zone_pain)
        .bind(&self.fifth_metatarsal_base_tenderness)
        .bind(&self.navicular_tenderness)
        .bind(&self.able_to_bear_weight_immediately)
        .bind(&self.able_to_bear_weight_now)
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
    pub injured_side: PatchValue<String>,
    #[serde(default)]
    pub hours_since_injury: PatchNullable<f64>,
    #[serde(default)]
    pub age_years: PatchNullable<i32>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub assessment_reliable: PatchValue<String>,
    #[serde(default)]
    pub malleolar_zone_pain: PatchValue<String>,
    #[serde(default)]
    pub lateral_malleolus_tenderness: PatchValue<String>,
    #[serde(default)]
    pub medial_malleolus_tenderness: PatchValue<String>,
    #[serde(default)]
    pub midfoot_zone_pain: PatchValue<String>,
    #[serde(default)]
    pub fifth_metatarsal_base_tenderness: PatchValue<String>,
    #[serde(default)]
    pub navicular_tenderness: PatchValue<String>,
    #[serde(default)]
    pub able_to_bear_weight_immediately: PatchValue<String>,
    #[serde(default)]
    pub able_to_bear_weight_now: PatchValue<String>,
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
            injured_side: self.injured_side.apply(current.injured_side),
            hours_since_injury: self.hours_since_injury.apply(current.hours_since_injury),
            age_years: self.age_years.apply(current.age_years),
            sex: self.sex.apply(current.sex),
            assessment_reliable: self.assessment_reliable.apply(current.assessment_reliable),
            malleolar_zone_pain: self.malleolar_zone_pain.apply(current.malleolar_zone_pain),
            lateral_malleolus_tenderness: self.lateral_malleolus_tenderness.apply(current.lateral_malleolus_tenderness),
            medial_malleolus_tenderness: self.medial_malleolus_tenderness.apply(current.medial_malleolus_tenderness),
            midfoot_zone_pain: self.midfoot_zone_pain.apply(current.midfoot_zone_pain),
            fifth_metatarsal_base_tenderness: self.fifth_metatarsal_base_tenderness.apply(current.fifth_metatarsal_base_tenderness),
            navicular_tenderness: self.navicular_tenderness.apply(current.navicular_tenderness),
            able_to_bear_weight_immediately: self.able_to_bear_weight_immediately.apply(current.able_to_bear_weight_immediately),
            able_to_bear_weight_now: self.able_to_bear_weight_now.apply(current.able_to_bear_weight_now),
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
        .prefix("api/ottawa-ankle-rules/ottawa_ankle_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
