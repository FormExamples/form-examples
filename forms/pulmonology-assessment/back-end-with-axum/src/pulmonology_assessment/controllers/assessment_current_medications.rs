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
    pub inhaler_use: String,
    pub inhaler_technique_assessed: String,
    pub inhaler_technique_adequate: String,
    pub short_acting_bronchodilator: String,
    #[validate(length(max = TEXT_MAX))]
    pub saba_frequency: String,
    pub long_acting_bronchodilator: String,
    pub inhaled_corticosteroid: String,
    pub combination_inhaler: String,
    pub long_term_oxygen_therapy: String,
    #[validate(range(min = -99.9, max = 99.9))]
    pub oxygen_flow_rate_lmin: Option<f64>,
    pub oxygen_hours_per_day: Option<i32>,
    pub nebuliser_use: String,
    #[validate(length(max = TEXT_MAX))]
    pub oral_medications: String,
    pub medication_adherence: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_current_medications (assessment_id, inhaler_use, \
            inhaler_technique_assessed, inhaler_technique_adequate, \
            short_acting_bronchodilator, saba_frequency, long_acting_bronchodilator, \
            inhaled_corticosteroid, combination_inhaler, long_term_oxygen_therapy, \
            oxygen_flow_rate_lmin, oxygen_hours_per_day, nebuliser_use, \
            oral_medications, medication_adherence, additional_notes) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.inhaler_use)
        .bind(&self.inhaler_technique_assessed)
        .bind(&self.inhaler_technique_adequate)
        .bind(&self.short_acting_bronchodilator)
        .bind(&self.saba_frequency)
        .bind(&self.long_acting_bronchodilator)
        .bind(&self.inhaled_corticosteroid)
        .bind(&self.combination_inhaler)
        .bind(&self.long_term_oxygen_therapy)
        .bind(self.oxygen_flow_rate_lmin)
        .bind(self.oxygen_hours_per_day)
        .bind(&self.nebuliser_use)
        .bind(&self.oral_medications)
        .bind(&self.medication_adherence)
        .bind(&self.additional_notes)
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
            "UPDATE assessment_current_medications SET assessment_id = $2, inhaler_use = \
            $3, inhaler_technique_assessed = $4, inhaler_technique_adequate = $5, \
            short_acting_bronchodilator = $6, saba_frequency = $7, \
            long_acting_bronchodilator = $8, inhaled_corticosteroid = $9, \
            combination_inhaler = $10, long_term_oxygen_therapy = $11, \
            oxygen_flow_rate_lmin = $12, oxygen_hours_per_day = $13, nebuliser_use = \
            $14, oral_medications = $15, medication_adherence = $16, additional_notes = \
            $17, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.inhaler_use)
        .bind(&self.inhaler_technique_assessed)
        .bind(&self.inhaler_technique_adequate)
        .bind(&self.short_acting_bronchodilator)
        .bind(&self.saba_frequency)
        .bind(&self.long_acting_bronchodilator)
        .bind(&self.inhaled_corticosteroid)
        .bind(&self.combination_inhaler)
        .bind(&self.long_term_oxygen_therapy)
        .bind(self.oxygen_flow_rate_lmin)
        .bind(self.oxygen_hours_per_day)
        .bind(&self.nebuliser_use)
        .bind(&self.oral_medications)
        .bind(&self.medication_adherence)
        .bind(&self.additional_notes)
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
    pub inhaler_use: PatchValue<String>,
    #[serde(default)]
    pub inhaler_technique_assessed: PatchValue<String>,
    #[serde(default)]
    pub inhaler_technique_adequate: PatchValue<String>,
    #[serde(default)]
    pub short_acting_bronchodilator: PatchValue<String>,
    #[serde(default)]
    pub saba_frequency: PatchValue<String>,
    #[serde(default)]
    pub long_acting_bronchodilator: PatchValue<String>,
    #[serde(default)]
    pub inhaled_corticosteroid: PatchValue<String>,
    #[serde(default)]
    pub combination_inhaler: PatchValue<String>,
    #[serde(default)]
    pub long_term_oxygen_therapy: PatchValue<String>,
    #[serde(default)]
    pub oxygen_flow_rate_lmin: PatchNullable<f64>,
    #[serde(default)]
    pub oxygen_hours_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub nebuliser_use: PatchValue<String>,
    #[serde(default)]
    pub oral_medications: PatchValue<String>,
    #[serde(default)]
    pub medication_adherence: PatchValue<String>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            inhaler_use: self.inhaler_use.apply(current.inhaler_use),
            inhaler_technique_assessed: self.inhaler_technique_assessed.apply(current.inhaler_technique_assessed),
            inhaler_technique_adequate: self.inhaler_technique_adequate.apply(current.inhaler_technique_adequate),
            short_acting_bronchodilator: self.short_acting_bronchodilator.apply(current.short_acting_bronchodilator),
            saba_frequency: self.saba_frequency.apply(current.saba_frequency),
            long_acting_bronchodilator: self.long_acting_bronchodilator.apply(current.long_acting_bronchodilator),
            inhaled_corticosteroid: self.inhaled_corticosteroid.apply(current.inhaled_corticosteroid),
            combination_inhaler: self.combination_inhaler.apply(current.combination_inhaler),
            long_term_oxygen_therapy: self.long_term_oxygen_therapy.apply(current.long_term_oxygen_therapy),
            oxygen_flow_rate_lmin: self.oxygen_flow_rate_lmin.apply(current.oxygen_flow_rate_lmin),
            oxygen_hours_per_day: self.oxygen_hours_per_day.apply(current.oxygen_hours_per_day),
            nebuliser_use: self.nebuliser_use.apply(current.nebuliser_use),
            oral_medications: self.oral_medications.apply(current.oral_medications),
            medication_adherence: self.medication_adherence.apply(current.medication_adherence),
            additional_notes: self.additional_notes.apply(current.additional_notes),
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
        .prefix("api/pulmonology-assessment/assessment_current_medications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
