#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::ciwa_ar_scales::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub nausea_vomiting: String,
    pub tremor: String,
    pub paroxysmal_sweats: String,
    pub anxiety: String,
    pub agitation: String,
    pub tactile_disturbances: String,
    pub auditory_disturbances: String,
    pub visual_disturbances: String,
    pub headache: String,
    pub orientation: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO ciwa_ar_scales (status, patient_identifier, assessed_at, care_setting, nausea_vomiting, tremor, paroxysmal_sweats, anxiety, agitation, tactile_disturbances, auditory_disturbances, visual_disturbances, headache, orientation, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.nausea_vomiting)
        .bind(&self.tremor)
        .bind(&self.paroxysmal_sweats)
        .bind(&self.anxiety)
        .bind(&self.agitation)
        .bind(&self.tactile_disturbances)
        .bind(&self.auditory_disturbances)
        .bind(&self.visual_disturbances)
        .bind(&self.headache)
        .bind(&self.orientation)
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
            "UPDATE ciwa_ar_scales SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, nausea_vomiting = $6, tremor = $7, paroxysmal_sweats = $8, anxiety = $9, agitation = $10, tactile_disturbances = $11, auditory_disturbances = $12, visual_disturbances = $13, headache = $14, orientation = $15, clinical_notes = $16, patient_id = $17, clinician_id = $18, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.nausea_vomiting)
        .bind(&self.tremor)
        .bind(&self.paroxysmal_sweats)
        .bind(&self.anxiety)
        .bind(&self.agitation)
        .bind(&self.tactile_disturbances)
        .bind(&self.auditory_disturbances)
        .bind(&self.visual_disturbances)
        .bind(&self.headache)
        .bind(&self.orientation)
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
    pub nausea_vomiting: PatchValue<String>,
    #[serde(default)]
    pub tremor: PatchValue<String>,
    #[serde(default)]
    pub paroxysmal_sweats: PatchValue<String>,
    #[serde(default)]
    pub anxiety: PatchValue<String>,
    #[serde(default)]
    pub agitation: PatchValue<String>,
    #[serde(default)]
    pub tactile_disturbances: PatchValue<String>,
    #[serde(default)]
    pub auditory_disturbances: PatchValue<String>,
    #[serde(default)]
    pub visual_disturbances: PatchValue<String>,
    #[serde(default)]
    pub headache: PatchValue<String>,
    #[serde(default)]
    pub orientation: PatchValue<String>,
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
            nausea_vomiting: self.nausea_vomiting.apply(current.nausea_vomiting),
            tremor: self.tremor.apply(current.tremor),
            paroxysmal_sweats: self.paroxysmal_sweats.apply(current.paroxysmal_sweats),
            anxiety: self.anxiety.apply(current.anxiety),
            agitation: self.agitation.apply(current.agitation),
            tactile_disturbances: self.tactile_disturbances.apply(current.tactile_disturbances),
            auditory_disturbances: self.auditory_disturbances.apply(current.auditory_disturbances),
            visual_disturbances: self.visual_disturbances.apply(current.visual_disturbances),
            headache: self.headache.apply(current.headache),
            orientation: self.orientation.apply(current.orientation),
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
        .prefix("api/ciwa-ar-alcohol-withdrawal-scale/ciwa_ar_scales/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
