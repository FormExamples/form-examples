#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::anion_gap_calculators::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clinician_name: String,
    pub clinician_role: String,
    pub calculated_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_context: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    #[validate(range(min = -999.99, max = 999.99))]
    pub sodium_mmol_l: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub potassium_mmol_l: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub chloride_mmol_l: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub bicarbonate_mmol_l: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub albumin_g_l: Option<f64>,
    pub include_potassium: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO anion_gap_calculators (patient_id, clinician_id, clinician_name, \
            clinician_role, calculated_at, care_setting, clinical_context, \
            patient_identifier, age_band, sex, sodium_mmol_l, potassium_mmol_l, \
            chloride_mmol_l, bicarbonate_mmol_l, albumin_g_l, include_potassium) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) \
            RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.calculated_at)
        .bind(&self.care_setting)
        .bind(&self.clinical_context)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.sodium_mmol_l)
        .bind(self.potassium_mmol_l)
        .bind(self.chloride_mmol_l)
        .bind(self.bicarbonate_mmol_l)
        .bind(self.albumin_g_l)
        .bind(&self.include_potassium)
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
            "UPDATE anion_gap_calculators SET patient_id = $2, clinician_id = $3, \
            clinician_name = $4, clinician_role = $5, calculated_at = $6, care_setting = \
            $7, clinical_context = $8, patient_identifier = $9, age_band = $10, sex = \
            $11, sodium_mmol_l = $12, potassium_mmol_l = $13, chloride_mmol_l = $14, \
            bicarbonate_mmol_l = $15, albumin_g_l = $16, include_potassium = $17, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.calculated_at)
        .bind(&self.care_setting)
        .bind(&self.clinical_context)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.sodium_mmol_l)
        .bind(self.potassium_mmol_l)
        .bind(self.chloride_mmol_l)
        .bind(self.bicarbonate_mmol_l)
        .bind(self.albumin_g_l)
        .bind(&self.include_potassium)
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
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub clinician_name: PatchValue<String>,
    #[serde(default)]
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub calculated_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub clinical_context: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub sodium_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub potassium_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub chloride_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub bicarbonate_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub albumin_g_l: PatchNullable<f64>,
    #[serde(default)]
    pub include_potassium: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            calculated_at: self.calculated_at.apply(current.calculated_at),
            care_setting: self.care_setting.apply(current.care_setting),
            clinical_context: self.clinical_context.apply(current.clinical_context),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            sodium_mmol_l: self.sodium_mmol_l.apply(current.sodium_mmol_l),
            potassium_mmol_l: self.potassium_mmol_l.apply(current.potassium_mmol_l),
            chloride_mmol_l: self.chloride_mmol_l.apply(current.chloride_mmol_l),
            bicarbonate_mmol_l: self.bicarbonate_mmol_l.apply(current.bicarbonate_mmol_l),
            albumin_g_l: self.albumin_g_l.apply(current.albumin_g_l),
            include_potassium: self.include_potassium.apply(current.include_potassium),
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
        .prefix("api/anion-gap-calculator/anion_gap_calculators/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
