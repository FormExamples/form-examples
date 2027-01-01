#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::partogram_observations::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub partogram_id: Uuid,
    pub observed_at: Option<DateTimeWithTimeZone>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub cervical_dilatation_cm: Option<f64>,
    #[validate(range(min = -9.9, max = 9.9))]
    pub descent_fifths: Option<f64>,
    #[validate(range(min = -999.0, max = 999.0))]
    pub contractions_per_10_min: Option<f64>,
    pub contraction_duration_band: String,
    pub contraction_strength: String,
    pub fetal_heart_rate: Option<i32>,
    pub liquor_state: String,
    pub moulding: String,
    pub systolic_blood_pressure: Option<i32>,
    pub diastolic_blood_pressure: Option<i32>,
    pub pulse: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub temperature: Option<f64>,
    #[validate(range(min = -999999.0, max = 999999.0))]
    pub urine_volume_ml: Option<f64>,
    pub urine_protein: String,
    pub urine_ketones: String,
    pub urine_glucose: String,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub oxytocin_rate: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub drugs_and_fluids: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO partogram_observations (partogram_id, observed_at, \
            cervical_dilatation_cm, descent_fifths, contractions_per_10_min, \
            contraction_duration_band, contraction_strength, fetal_heart_rate, liquor_state, \
            moulding, systolic_blood_pressure, diastolic_blood_pressure, pulse, temperature, \
            urine_volume_ml, urine_protein, urine_ketones, urine_glucose, oxytocin_rate, \
            drugs_and_fluids) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20) RETURNING *",
        )
        .bind(self.partogram_id)
        .bind(self.observed_at)
        .bind(self.cervical_dilatation_cm)
        .bind(self.descent_fifths)
        .bind(self.contractions_per_10_min)
        .bind(&self.contraction_duration_band)
        .bind(&self.contraction_strength)
        .bind(self.fetal_heart_rate)
        .bind(&self.liquor_state)
        .bind(&self.moulding)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(self.pulse)
        .bind(self.temperature)
        .bind(self.urine_volume_ml)
        .bind(&self.urine_protein)
        .bind(&self.urine_ketones)
        .bind(&self.urine_glucose)
        .bind(self.oxytocin_rate)
        .bind(&self.drugs_and_fluids)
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
            "UPDATE partogram_observations SET partogram_id = $2, observed_at = $3, \
            cervical_dilatation_cm = $4, descent_fifths = $5, contractions_per_10_min = \
            $6, contraction_duration_band = $7, contraction_strength = $8, \
            fetal_heart_rate = $9, liquor_state = $10, moulding = $11, \
            systolic_blood_pressure = $12, diastolic_blood_pressure = $13, pulse = $14, \
            temperature = $15, urine_volume_ml = $16, urine_protein = $17, urine_ketones \
            = $18, urine_glucose = $19, oxytocin_rate = $20, drugs_and_fluids = $21, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($22::timestamptz IS NULL OR updated_at = $22) RETURNING *",
        )
        .bind(id)
        .bind(self.partogram_id)
        .bind(self.observed_at)
        .bind(self.cervical_dilatation_cm)
        .bind(self.descent_fifths)
        .bind(self.contractions_per_10_min)
        .bind(&self.contraction_duration_band)
        .bind(&self.contraction_strength)
        .bind(self.fetal_heart_rate)
        .bind(&self.liquor_state)
        .bind(&self.moulding)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(self.pulse)
        .bind(self.temperature)
        .bind(self.urine_volume_ml)
        .bind(&self.urine_protein)
        .bind(&self.urine_ketones)
        .bind(&self.urine_glucose)
        .bind(self.oxytocin_rate)
        .bind(&self.drugs_and_fluids)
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
    pub partogram_id: PatchValue<Uuid>,
    #[serde(default)]
    pub observed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub cervical_dilatation_cm: PatchNullable<f64>,
    #[serde(default)]
    pub descent_fifths: PatchNullable<f64>,
    #[serde(default)]
    pub contractions_per_10_min: PatchNullable<f64>,
    #[serde(default)]
    pub contraction_duration_band: PatchValue<String>,
    #[serde(default)]
    pub contraction_strength: PatchValue<String>,
    #[serde(default)]
    pub fetal_heart_rate: PatchNullable<i32>,
    #[serde(default)]
    pub liquor_state: PatchValue<String>,
    #[serde(default)]
    pub moulding: PatchValue<String>,
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub diastolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub pulse: PatchNullable<i32>,
    #[serde(default)]
    pub temperature: PatchNullable<f64>,
    #[serde(default)]
    pub urine_volume_ml: PatchNullable<f64>,
    #[serde(default)]
    pub urine_protein: PatchValue<String>,
    #[serde(default)]
    pub urine_ketones: PatchValue<String>,
    #[serde(default)]
    pub urine_glucose: PatchValue<String>,
    #[serde(default)]
    pub oxytocin_rate: PatchNullable<f64>,
    #[serde(default)]
    pub drugs_and_fluids: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            partogram_id: self.partogram_id.apply(current.partogram_id),
            observed_at: self.observed_at.apply(current.observed_at),
            cervical_dilatation_cm: self.cervical_dilatation_cm.apply(current.cervical_dilatation_cm),
            descent_fifths: self.descent_fifths.apply(current.descent_fifths),
            contractions_per_10_min: self.contractions_per_10_min.apply(current.contractions_per_10_min),
            contraction_duration_band: self.contraction_duration_band.apply(current.contraction_duration_band),
            contraction_strength: self.contraction_strength.apply(current.contraction_strength),
            fetal_heart_rate: self.fetal_heart_rate.apply(current.fetal_heart_rate),
            liquor_state: self.liquor_state.apply(current.liquor_state),
            moulding: self.moulding.apply(current.moulding),
            systolic_blood_pressure: self.systolic_blood_pressure.apply(current.systolic_blood_pressure),
            diastolic_blood_pressure: self.diastolic_blood_pressure.apply(current.diastolic_blood_pressure),
            pulse: self.pulse.apply(current.pulse),
            temperature: self.temperature.apply(current.temperature),
            urine_volume_ml: self.urine_volume_ml.apply(current.urine_volume_ml),
            urine_protein: self.urine_protein.apply(current.urine_protein),
            urine_ketones: self.urine_ketones.apply(current.urine_ketones),
            urine_glucose: self.urine_glucose.apply(current.urine_glucose),
            oxytocin_rate: self.oxytocin_rate.apply(current.oxytocin_rate),
            drugs_and_fluids: self.drugs_and_fluids.apply(current.drugs_and_fluids),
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
        .prefix("api/partogram/partogram_observations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
