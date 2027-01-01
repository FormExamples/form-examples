#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::parkland_formula_for_burns::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clinician_name: String,
    pub clinician_role: String,
    pub care_setting: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_kg: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub tbsa_percent: Option<f64>,
    pub tbsa_method: String,
    pub injury_at: Option<DateTimeWithTimeZone>,
    pub injury_time_known: String,
    pub inhalation_suspected: String,
    pub circumferential_or_deep: String,
    pub mechanism: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO parkland_formula_for_burns (patient_id, clinician_id, \
            clinician_name, clinician_role, care_setting, assessed_at, \
            patient_identifier, age_band, sex, weight_kg, tbsa_percent, tbsa_method, \
            injury_at, injury_time_known, inhalation_suspected, circumferential_or_deep, \
            mechanism) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(&self.care_setting)
        .bind(self.assessed_at)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.weight_kg)
        .bind(self.tbsa_percent)
        .bind(&self.tbsa_method)
        .bind(self.injury_at)
        .bind(&self.injury_time_known)
        .bind(&self.inhalation_suspected)
        .bind(&self.circumferential_or_deep)
        .bind(&self.mechanism)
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
            "UPDATE parkland_formula_for_burns SET patient_id = $2, clinician_id = $3, \
            clinician_name = $4, clinician_role = $5, care_setting = $6, assessed_at = \
            $7, patient_identifier = $8, age_band = $9, sex = $10, weight_kg = $11, \
            tbsa_percent = $12, tbsa_method = $13, injury_at = $14, injury_time_known = \
            $15, inhalation_suspected = $16, circumferential_or_deep = $17, mechanism = \
            $18, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(&self.care_setting)
        .bind(self.assessed_at)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.weight_kg)
        .bind(self.tbsa_percent)
        .bind(&self.tbsa_method)
        .bind(self.injury_at)
        .bind(&self.injury_time_known)
        .bind(&self.inhalation_suspected)
        .bind(&self.circumferential_or_deep)
        .bind(&self.mechanism)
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
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub weight_kg: PatchNullable<f64>,
    #[serde(default)]
    pub tbsa_percent: PatchNullable<f64>,
    #[serde(default)]
    pub tbsa_method: PatchValue<String>,
    #[serde(default)]
    pub injury_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub injury_time_known: PatchValue<String>,
    #[serde(default)]
    pub inhalation_suspected: PatchValue<String>,
    #[serde(default)]
    pub circumferential_or_deep: PatchValue<String>,
    #[serde(default)]
    pub mechanism: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            care_setting: self.care_setting.apply(current.care_setting),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            weight_kg: self.weight_kg.apply(current.weight_kg),
            tbsa_percent: self.tbsa_percent.apply(current.tbsa_percent),
            tbsa_method: self.tbsa_method.apply(current.tbsa_method),
            injury_at: self.injury_at.apply(current.injury_at),
            injury_time_known: self.injury_time_known.apply(current.injury_time_known),
            inhalation_suspected: self.inhalation_suspected.apply(current.inhalation_suspected),
            circumferential_or_deep: self.circumferential_or_deep.apply(current.circumferential_or_deep),
            mechanism: self.mechanism.apply(current.mechanism),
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
        .prefix("api/parkland-formula-for-burns/parkland_formula_for_burns/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
