#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pecarn_head_injury_rules::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub age_group: String,
    pub gcs_under_15_or_ams: String,
    pub palpable_skull_fracture: String,
    pub basilar_skull_fracture_sign: String,
    pub non_frontal_haematoma: String,
    pub loc_five_sec_or_more: String,
    pub not_acting_normally_per_parent: String,
    pub any_loc: String,
    pub history_of_vomiting: String,
    pub severe_headache: String,
    pub severe_mechanism: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO pecarn_head_injury_rules (status, patient_identifier, assessed_at, care_setting, age_group, gcs_under_15_or_ams, palpable_skull_fracture, basilar_skull_fracture_sign, non_frontal_haematoma, loc_five_sec_or_more, not_acting_normally_per_parent, any_loc, history_of_vomiting, severe_headache, severe_mechanism, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.age_group)
        .bind(&self.gcs_under_15_or_ams)
        .bind(&self.palpable_skull_fracture)
        .bind(&self.basilar_skull_fracture_sign)
        .bind(&self.non_frontal_haematoma)
        .bind(&self.loc_five_sec_or_more)
        .bind(&self.not_acting_normally_per_parent)
        .bind(&self.any_loc)
        .bind(&self.history_of_vomiting)
        .bind(&self.severe_headache)
        .bind(&self.severe_mechanism)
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
            "UPDATE pecarn_head_injury_rules SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, age_group = $6, gcs_under_15_or_ams = $7, palpable_skull_fracture = $8, basilar_skull_fracture_sign = $9, non_frontal_haematoma = $10, loc_five_sec_or_more = $11, not_acting_normally_per_parent = $12, any_loc = $13, history_of_vomiting = $14, severe_headache = $15, severe_mechanism = $16, clinical_notes = $17, patient_id = $18, clinician_id = $19, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.age_group)
        .bind(&self.gcs_under_15_or_ams)
        .bind(&self.palpable_skull_fracture)
        .bind(&self.basilar_skull_fracture_sign)
        .bind(&self.non_frontal_haematoma)
        .bind(&self.loc_five_sec_or_more)
        .bind(&self.not_acting_normally_per_parent)
        .bind(&self.any_loc)
        .bind(&self.history_of_vomiting)
        .bind(&self.severe_headache)
        .bind(&self.severe_mechanism)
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
    pub age_group: PatchValue<String>,
    #[serde(default)]
    pub gcs_under_15_or_ams: PatchValue<String>,
    #[serde(default)]
    pub palpable_skull_fracture: PatchValue<String>,
    #[serde(default)]
    pub basilar_skull_fracture_sign: PatchValue<String>,
    #[serde(default)]
    pub non_frontal_haematoma: PatchValue<String>,
    #[serde(default)]
    pub loc_five_sec_or_more: PatchValue<String>,
    #[serde(default)]
    pub not_acting_normally_per_parent: PatchValue<String>,
    #[serde(default)]
    pub any_loc: PatchValue<String>,
    #[serde(default)]
    pub history_of_vomiting: PatchValue<String>,
    #[serde(default)]
    pub severe_headache: PatchValue<String>,
    #[serde(default)]
    pub severe_mechanism: PatchValue<String>,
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
            age_group: self.age_group.apply(current.age_group),
            gcs_under_15_or_ams: self.gcs_under_15_or_ams.apply(current.gcs_under_15_or_ams),
            palpable_skull_fracture: self.palpable_skull_fracture.apply(current.palpable_skull_fracture),
            basilar_skull_fracture_sign: self.basilar_skull_fracture_sign.apply(current.basilar_skull_fracture_sign),
            non_frontal_haematoma: self.non_frontal_haematoma.apply(current.non_frontal_haematoma),
            loc_five_sec_or_more: self.loc_five_sec_or_more.apply(current.loc_five_sec_or_more),
            not_acting_normally_per_parent: self.not_acting_normally_per_parent.apply(current.not_acting_normally_per_parent),
            any_loc: self.any_loc.apply(current.any_loc),
            history_of_vomiting: self.history_of_vomiting.apply(current.history_of_vomiting),
            severe_headache: self.severe_headache.apply(current.severe_headache),
            severe_mechanism: self.severe_mechanism.apply(current.severe_mechanism),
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
        .prefix("api/pecarn-paediatric-head-injury-rule/pecarn_head_injury_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
