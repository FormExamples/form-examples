#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::cows_withdrawal_scales::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub resting_pulse: String,
    pub sweating: String,
    pub restlessness: String,
    pub pupil_size: String,
    pub bone_joint_aches: String,
    pub runny_nose_tearing: String,
    pub gi_upset: String,
    pub tremor: String,
    pub yawning: String,
    pub anxiety_irritability: String,
    pub gooseflesh_skin: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO cows_withdrawal_scales (status, patient_identifier, assessed_at, care_setting, resting_pulse, sweating, restlessness, pupil_size, bone_joint_aches, runny_nose_tearing, gi_upset, tremor, yawning, anxiety_irritability, gooseflesh_skin, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.resting_pulse)
        .bind(&self.sweating)
        .bind(&self.restlessness)
        .bind(&self.pupil_size)
        .bind(&self.bone_joint_aches)
        .bind(&self.runny_nose_tearing)
        .bind(&self.gi_upset)
        .bind(&self.tremor)
        .bind(&self.yawning)
        .bind(&self.anxiety_irritability)
        .bind(&self.gooseflesh_skin)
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
            "UPDATE cows_withdrawal_scales SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, resting_pulse = $6, sweating = $7, restlessness = $8, pupil_size = $9, bone_joint_aches = $10, runny_nose_tearing = $11, gi_upset = $12, tremor = $13, yawning = $14, anxiety_irritability = $15, gooseflesh_skin = $16, clinical_notes = $17, patient_id = $18, clinician_id = $19, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.resting_pulse)
        .bind(&self.sweating)
        .bind(&self.restlessness)
        .bind(&self.pupil_size)
        .bind(&self.bone_joint_aches)
        .bind(&self.runny_nose_tearing)
        .bind(&self.gi_upset)
        .bind(&self.tremor)
        .bind(&self.yawning)
        .bind(&self.anxiety_irritability)
        .bind(&self.gooseflesh_skin)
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
    pub resting_pulse: PatchValue<String>,
    #[serde(default)]
    pub sweating: PatchValue<String>,
    #[serde(default)]
    pub restlessness: PatchValue<String>,
    #[serde(default)]
    pub pupil_size: PatchValue<String>,
    #[serde(default)]
    pub bone_joint_aches: PatchValue<String>,
    #[serde(default)]
    pub runny_nose_tearing: PatchValue<String>,
    #[serde(default)]
    pub gi_upset: PatchValue<String>,
    #[serde(default)]
    pub tremor: PatchValue<String>,
    #[serde(default)]
    pub yawning: PatchValue<String>,
    #[serde(default)]
    pub anxiety_irritability: PatchValue<String>,
    #[serde(default)]
    pub gooseflesh_skin: PatchValue<String>,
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
            resting_pulse: self.resting_pulse.apply(current.resting_pulse),
            sweating: self.sweating.apply(current.sweating),
            restlessness: self.restlessness.apply(current.restlessness),
            pupil_size: self.pupil_size.apply(current.pupil_size),
            bone_joint_aches: self.bone_joint_aches.apply(current.bone_joint_aches),
            runny_nose_tearing: self.runny_nose_tearing.apply(current.runny_nose_tearing),
            gi_upset: self.gi_upset.apply(current.gi_upset),
            tremor: self.tremor.apply(current.tremor),
            yawning: self.yawning.apply(current.yawning),
            anxiety_irritability: self.anxiety_irritability.apply(current.anxiety_irritability),
            gooseflesh_skin: self.gooseflesh_skin.apply(current.gooseflesh_skin),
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
        .prefix("api/clinical-opiate-withdrawal-scale/cows_withdrawal_scales/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
