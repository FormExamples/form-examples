#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessments::Model;
use crate::support::validation::unprocessable;

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub status: String,
    #[serde(default)]
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub fev1: Option<f64>,
    #[serde(default)]
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub fvc: Option<f64>,
    #[serde(default)]
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub fev1_fvc_ratio: Option<f64>,
    #[serde(default)]
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub dlco: Option<f64>,
    #[serde(default)]
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub tlc: Option<f64>,
    #[serde(default)]
    #[validate(range(min = -999.9, max = 999.9))]
    pub oxygen_saturation: Option<f64>,
    #[serde(default)]
    pub osa_screen_snoring: Option<String>,
    #[serde(default)]
    pub osa_screen_tired: Option<String>,
    #[serde(default)]
    pub osa_screen_observed_apnoea: Option<String>,
    #[serde(default)]
    pub osa_screen_hypertension: Option<String>,
    #[serde(default)]
    pub osa_screen_bmi_over35: Option<String>,
    #[serde(default)]
    pub osa_screen_age50_plus: Option<String>,
    #[serde(default)]
    pub osa_screen_neck_over40cm: Option<String>,
    #[serde(default)]
    pub osa_screen_male: Option<String>,
    #[serde(default)]
    pub stop_bang_score: Option<i32>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessments (patient_id, status, fev1, fvc, fev1_fvc_ratio, \
            dlco, tlc, oxygen_saturation, osa_screen_snoring, osa_screen_tired, \
            osa_screen_observed_apnoea, osa_screen_hypertension, osa_screen_bmi_over35, \
            osa_screen_age50_plus, osa_screen_neck_over40cm, osa_screen_male, \
            stop_bang_score) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, ''), \
            COALESCE($10, ''), COALESCE($11, ''), COALESCE($12, ''), COALESCE($13, ''), \
            COALESCE($14, ''), COALESCE($15, ''), COALESCE($16, ''), $17) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(&self.status)
        .bind(self.fev1)
        .bind(self.fvc)
        .bind(self.fev1_fvc_ratio)
        .bind(self.dlco)
        .bind(self.tlc)
        .bind(self.oxygen_saturation)
        .bind(&self.osa_screen_snoring)
        .bind(&self.osa_screen_tired)
        .bind(&self.osa_screen_observed_apnoea)
        .bind(&self.osa_screen_hypertension)
        .bind(&self.osa_screen_bmi_over35)
        .bind(&self.osa_screen_age50_plus)
        .bind(&self.osa_screen_neck_over40cm)
        .bind(&self.osa_screen_male)
        .bind(self.stop_bang_score)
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
            "UPDATE assessments SET patient_id = $2, status = $3, fev1 = $4, fvc = $5, \
            fev1_fvc_ratio = $6, dlco = $7, tlc = $8, oxygen_saturation = $9, \
            osa_screen_snoring = COALESCE($10, osa_screen_snoring), osa_screen_tired = \
            COALESCE($11, osa_screen_tired), osa_screen_observed_apnoea = COALESCE($12, \
            osa_screen_observed_apnoea), osa_screen_hypertension = COALESCE($13, \
            osa_screen_hypertension), osa_screen_bmi_over35 = COALESCE($14, \
            osa_screen_bmi_over35), osa_screen_age50_plus = COALESCE($15, \
            osa_screen_age50_plus), osa_screen_neck_over40cm = COALESCE($16, \
            osa_screen_neck_over40cm), osa_screen_male = COALESCE($17, osa_screen_male), \
            stop_bang_score = $18, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(&self.status)
        .bind(self.fev1)
        .bind(self.fvc)
        .bind(self.fev1_fvc_ratio)
        .bind(self.dlco)
        .bind(self.tlc)
        .bind(self.oxygen_saturation)
        .bind(&self.osa_screen_snoring)
        .bind(&self.osa_screen_tired)
        .bind(&self.osa_screen_observed_apnoea)
        .bind(&self.osa_screen_hypertension)
        .bind(&self.osa_screen_bmi_over35)
        .bind(&self.osa_screen_age50_plus)
        .bind(&self.osa_screen_neck_over40cm)
        .bind(&self.osa_screen_male)
        .bind(self.stop_bang_score)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub fev1: PatchNullable<f64>,
    #[serde(default)]
    pub fvc: PatchNullable<f64>,
    #[serde(default)]
    pub fev1_fvc_ratio: PatchNullable<f64>,
    #[serde(default)]
    pub dlco: PatchNullable<f64>,
    #[serde(default)]
    pub tlc: PatchNullable<f64>,
    #[serde(default)]
    pub oxygen_saturation: PatchNullable<f64>,
    #[serde(default)]
    pub osa_screen_snoring: PatchValue<String>,
    #[serde(default)]
    pub osa_screen_tired: PatchValue<String>,
    #[serde(default)]
    pub osa_screen_observed_apnoea: PatchValue<String>,
    #[serde(default)]
    pub osa_screen_hypertension: PatchValue<String>,
    #[serde(default)]
    pub osa_screen_bmi_over35: PatchValue<String>,
    #[serde(default)]
    pub osa_screen_age50_plus: PatchValue<String>,
    #[serde(default)]
    pub osa_screen_neck_over40cm: PatchValue<String>,
    #[serde(default)]
    pub osa_screen_male: PatchValue<String>,
    #[serde(default)]
    pub stop_bang_score: PatchNullable<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            status: self.status.apply(current.status),
            fev1: self.fev1.apply(current.fev1),
            fvc: self.fvc.apply(current.fvc),
            fev1_fvc_ratio: self.fev1_fvc_ratio.apply(current.fev1_fvc_ratio),
            dlco: self.dlco.apply(current.dlco),
            tlc: self.tlc.apply(current.tlc),
            oxygen_saturation: self.oxygen_saturation.apply(current.oxygen_saturation),
            osa_screen_snoring: Some(self.osa_screen_snoring.apply(current.osa_screen_snoring)),
            osa_screen_tired: Some(self.osa_screen_tired.apply(current.osa_screen_tired)),
            osa_screen_observed_apnoea: Some(self.osa_screen_observed_apnoea.apply(current.osa_screen_observed_apnoea)),
            osa_screen_hypertension: Some(self.osa_screen_hypertension.apply(current.osa_screen_hypertension)),
            osa_screen_bmi_over35: Some(self.osa_screen_bmi_over35.apply(current.osa_screen_bmi_over35)),
            osa_screen_age50_plus: Some(self.osa_screen_age50_plus.apply(current.osa_screen_age50_plus)),
            osa_screen_neck_over40cm: Some(self.osa_screen_neck_over40cm.apply(current.osa_screen_neck_over40cm)),
            osa_screen_male: Some(self.osa_screen_male.apply(current.osa_screen_male)),
            stop_bang_score: self.stop_bang_score.apply(current.stop_bang_score),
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
        .prefix("api/respirology-assessment/assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
