#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::casualty_card_vital_signs::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    pub heart_rate: Option<i32>,
    pub systolic_bp: Option<i32>,
    pub diastolic_bp: Option<i32>,
    pub respiratory_rate: Option<i32>,
    pub oxygen_saturation: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub supplemental_oxygen: String,
    #[validate(length(max = TEXT_MAX))]
    pub oxygen_flow_rate: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub temperature: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub blood_glucose: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub consciousness_level: String,
    pub pupil_left_size: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub pupil_left_reactive: String,
    pub pupil_right_size: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub pupil_right_reactive: String,
    #[validate(length(max = TEXT_MAX))]
    pub capillary_refill_time: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight: Option<f64>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO casualty_card_vital_signs (casualty_card_id, heart_rate, \
            systolic_bp, diastolic_bp, respiratory_rate, oxygen_saturation, \
            supplemental_oxygen, oxygen_flow_rate, temperature, blood_glucose, \
            consciousness_level, pupil_left_size, pupil_left_reactive, pupil_right_size, \
            pupil_right_reactive, capillary_refill_time, weight) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(self.heart_rate)
        .bind(self.systolic_bp)
        .bind(self.diastolic_bp)
        .bind(self.respiratory_rate)
        .bind(self.oxygen_saturation)
        .bind(&self.supplemental_oxygen)
        .bind(&self.oxygen_flow_rate)
        .bind(self.temperature)
        .bind(self.blood_glucose)
        .bind(&self.consciousness_level)
        .bind(self.pupil_left_size)
        .bind(&self.pupil_left_reactive)
        .bind(self.pupil_right_size)
        .bind(&self.pupil_right_reactive)
        .bind(&self.capillary_refill_time)
        .bind(self.weight)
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
            "UPDATE casualty_card_vital_signs SET casualty_card_id = $2, heart_rate = $3, \
            systolic_bp = $4, diastolic_bp = $5, respiratory_rate = $6, \
            oxygen_saturation = $7, supplemental_oxygen = $8, oxygen_flow_rate = $9, \
            temperature = $10, blood_glucose = $11, consciousness_level = $12, \
            pupil_left_size = $13, pupil_left_reactive = $14, pupil_right_size = $15, \
            pupil_right_reactive = $16, capillary_refill_time = $17, weight = $18, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(self.heart_rate)
        .bind(self.systolic_bp)
        .bind(self.diastolic_bp)
        .bind(self.respiratory_rate)
        .bind(self.oxygen_saturation)
        .bind(&self.supplemental_oxygen)
        .bind(&self.oxygen_flow_rate)
        .bind(self.temperature)
        .bind(self.blood_glucose)
        .bind(&self.consciousness_level)
        .bind(self.pupil_left_size)
        .bind(&self.pupil_left_reactive)
        .bind(self.pupil_right_size)
        .bind(&self.pupil_right_reactive)
        .bind(&self.capillary_refill_time)
        .bind(self.weight)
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
    pub casualty_card_id: PatchValue<Uuid>,
    #[serde(default)]
    pub heart_rate: PatchNullable<i32>,
    #[serde(default)]
    pub systolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub diastolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub respiratory_rate: PatchNullable<i32>,
    #[serde(default)]
    pub oxygen_saturation: PatchNullable<i32>,
    #[serde(default)]
    pub supplemental_oxygen: PatchValue<String>,
    #[serde(default)]
    pub oxygen_flow_rate: PatchValue<String>,
    #[serde(default)]
    pub temperature: PatchNullable<f64>,
    #[serde(default)]
    pub blood_glucose: PatchNullable<f64>,
    #[serde(default)]
    pub consciousness_level: PatchValue<String>,
    #[serde(default)]
    pub pupil_left_size: PatchNullable<i32>,
    #[serde(default)]
    pub pupil_left_reactive: PatchValue<String>,
    #[serde(default)]
    pub pupil_right_size: PatchNullable<i32>,
    #[serde(default)]
    pub pupil_right_reactive: PatchValue<String>,
    #[serde(default)]
    pub capillary_refill_time: PatchValue<String>,
    #[serde(default)]
    pub weight: PatchNullable<f64>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            heart_rate: self.heart_rate.apply(current.heart_rate),
            systolic_bp: self.systolic_bp.apply(current.systolic_bp),
            diastolic_bp: self.diastolic_bp.apply(current.diastolic_bp),
            respiratory_rate: self.respiratory_rate.apply(current.respiratory_rate),
            oxygen_saturation: self.oxygen_saturation.apply(current.oxygen_saturation),
            supplemental_oxygen: self.supplemental_oxygen.apply(current.supplemental_oxygen),
            oxygen_flow_rate: self.oxygen_flow_rate.apply(current.oxygen_flow_rate),
            temperature: self.temperature.apply(current.temperature),
            blood_glucose: self.blood_glucose.apply(current.blood_glucose),
            consciousness_level: self.consciousness_level.apply(current.consciousness_level),
            pupil_left_size: self.pupil_left_size.apply(current.pupil_left_size),
            pupil_left_reactive: self.pupil_left_reactive.apply(current.pupil_left_reactive),
            pupil_right_size: self.pupil_right_size.apply(current.pupil_right_size),
            pupil_right_reactive: self.pupil_right_reactive.apply(current.pupil_right_reactive),
            capillary_refill_time: self.capillary_refill_time.apply(current.capillary_refill_time),
            weight: self.weight.apply(current.weight),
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
        .prefix("api/casualty-card-form/casualty_card_vital_signs/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
