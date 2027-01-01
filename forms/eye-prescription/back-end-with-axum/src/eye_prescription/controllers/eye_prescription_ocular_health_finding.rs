//! Eye prescription ocular health finding module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::eye_prescription_ocular_health_findings::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Eye prescription id.
    pub eye_prescription_id: Uuid,
    /// Slit lamp right.
    #[validate(length(max = TEXT_MAX))]
    pub slit_lamp_right: String,
    /// Slit lamp left.
    #[validate(length(max = TEXT_MAX))]
    pub slit_lamp_left: String,
    /// Fundus right.
    #[validate(length(max = TEXT_MAX))]
    pub fundus_right: String,
    /// Fundus left.
    #[validate(length(max = TEXT_MAX))]
    pub fundus_left: String,
    /// Intraocular pressure right mmhg.
    #[validate(range(min = -999.9, max = 999.9))]
    pub intraocular_pressure_right_mmhg: Option<f64>,
    /// Intraocular pressure left mmhg.
    #[validate(range(min = -999.9, max = 999.9))]
    pub intraocular_pressure_left_mmhg: Option<f64>,
    /// Cup to disc ratio right.
    #[validate(range(min = -9.99, max = 9.99))]
    pub cup_to_disc_ratio_right: Option<f64>,
    /// Cup to disc ratio left.
    #[validate(range(min = -9.99, max = 9.99))]
    pub cup_to_disc_ratio_left: Option<f64>,
    /// Oct performed.
    pub oct_performed: bool,
    /// Oct findings.
    #[validate(length(max = TEXT_MAX))]
    pub oct_findings: String,
    /// Fields performed.
    pub fields_performed: bool,
    /// Fields findings.
    #[validate(length(max = TEXT_MAX))]
    pub fields_findings: String,
    /// Pathology flag.
    pub pathology_flag: bool,
    /// Refer ophthalmology.
    pub refer_ophthalmology: bool,
    /// Referral reason.
    #[validate(length(max = TEXT_MAX))]
    pub referral_reason: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO eye_prescription_ocular_health_findings (eye_prescription_id, \
            slit_lamp_right, slit_lamp_left, fundus_right, fundus_left, \
            intraocular_pressure_right_mmhg, intraocular_pressure_left_mmhg, \
            cup_to_disc_ratio_right, cup_to_disc_ratio_left, oct_performed, \
            oct_findings, fields_performed, fields_findings, pathology_flag, \
            refer_ophthalmology, referral_reason) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(self.eye_prescription_id)
        .bind(&self.slit_lamp_right)
        .bind(&self.slit_lamp_left)
        .bind(&self.fundus_right)
        .bind(&self.fundus_left)
        .bind(self.intraocular_pressure_right_mmhg)
        .bind(self.intraocular_pressure_left_mmhg)
        .bind(self.cup_to_disc_ratio_right)
        .bind(self.cup_to_disc_ratio_left)
        .bind(self.oct_performed)
        .bind(&self.oct_findings)
        .bind(self.fields_performed)
        .bind(&self.fields_findings)
        .bind(self.pathology_flag)
        .bind(self.refer_ophthalmology)
        .bind(&self.referral_reason)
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
            "UPDATE eye_prescription_ocular_health_findings SET eye_prescription_id = $2, \
            slit_lamp_right = $3, slit_lamp_left = $4, fundus_right = $5, fundus_left = \
            $6, intraocular_pressure_right_mmhg = $7, intraocular_pressure_left_mmhg = \
            $8, cup_to_disc_ratio_right = $9, cup_to_disc_ratio_left = $10, \
            oct_performed = $11, oct_findings = $12, fields_performed = $13, \
            fields_findings = $14, pathology_flag = $15, refer_ophthalmology = $16, \
            referral_reason = $17, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.eye_prescription_id)
        .bind(&self.slit_lamp_right)
        .bind(&self.slit_lamp_left)
        .bind(&self.fundus_right)
        .bind(&self.fundus_left)
        .bind(self.intraocular_pressure_right_mmhg)
        .bind(self.intraocular_pressure_left_mmhg)
        .bind(self.cup_to_disc_ratio_right)
        .bind(self.cup_to_disc_ratio_left)
        .bind(self.oct_performed)
        .bind(&self.oct_findings)
        .bind(self.fields_performed)
        .bind(&self.fields_findings)
        .bind(self.pathology_flag)
        .bind(self.refer_ophthalmology)
        .bind(&self.referral_reason)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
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
    pub eye_prescription_id: PatchValue<Uuid>,
    #[serde(default)]
    pub slit_lamp_right: PatchValue<String>,
    #[serde(default)]
    pub slit_lamp_left: PatchValue<String>,
    #[serde(default)]
    pub fundus_right: PatchValue<String>,
    #[serde(default)]
    pub fundus_left: PatchValue<String>,
    #[serde(default)]
    pub intraocular_pressure_right_mmhg: PatchNullable<f64>,
    #[serde(default)]
    pub intraocular_pressure_left_mmhg: PatchNullable<f64>,
    #[serde(default)]
    pub cup_to_disc_ratio_right: PatchNullable<f64>,
    #[serde(default)]
    pub cup_to_disc_ratio_left: PatchNullable<f64>,
    #[serde(default)]
    pub oct_performed: PatchValue<bool>,
    #[serde(default)]
    pub oct_findings: PatchValue<String>,
    #[serde(default)]
    pub fields_performed: PatchValue<bool>,
    #[serde(default)]
    pub fields_findings: PatchValue<String>,
    #[serde(default)]
    pub pathology_flag: PatchValue<bool>,
    #[serde(default)]
    pub refer_ophthalmology: PatchValue<bool>,
    #[serde(default)]
    pub referral_reason: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            eye_prescription_id: self.eye_prescription_id.apply(current.eye_prescription_id),
            slit_lamp_right: self.slit_lamp_right.apply(current.slit_lamp_right),
            slit_lamp_left: self.slit_lamp_left.apply(current.slit_lamp_left),
            fundus_right: self.fundus_right.apply(current.fundus_right),
            fundus_left: self.fundus_left.apply(current.fundus_left),
            intraocular_pressure_right_mmhg: self.intraocular_pressure_right_mmhg.apply(current.intraocular_pressure_right_mmhg),
            intraocular_pressure_left_mmhg: self.intraocular_pressure_left_mmhg.apply(current.intraocular_pressure_left_mmhg),
            cup_to_disc_ratio_right: self.cup_to_disc_ratio_right.apply(current.cup_to_disc_ratio_right),
            cup_to_disc_ratio_left: self.cup_to_disc_ratio_left.apply(current.cup_to_disc_ratio_left),
            oct_performed: self.oct_performed.apply(current.oct_performed),
            oct_findings: self.oct_findings.apply(current.oct_findings),
            fields_performed: self.fields_performed.apply(current.fields_performed),
            fields_findings: self.fields_findings.apply(current.fields_findings),
            pathology_flag: self.pathology_flag.apply(current.pathology_flag),
            refer_ophthalmology: self.refer_ophthalmology.apply(current.refer_ophthalmology),
            referral_reason: self.referral_reason.apply(current.referral_reason),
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

/// Update.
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

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/eye-prescription/eye_prescription_ocular_health_findings/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
