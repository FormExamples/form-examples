#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::canadian_ct_head_rules::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub gcs_under_15_at_2h: String,
    pub open_or_depressed_skull_fracture: String,
    pub basal_skull_fracture_sign: String,
    pub vomiting_two_or_more: String,
    pub age_65_or_older: String,
    pub retrograde_amnesia_30_min: String,
    pub dangerous_mechanism: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO canadian_ct_head_rules (status, patient_identifier, assessed_at, care_setting, gcs_under_15_at_2h, open_or_depressed_skull_fracture, basal_skull_fracture_sign, vomiting_two_or_more, age_65_or_older, retrograde_amnesia_30_min, dangerous_mechanism, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.gcs_under_15_at_2h)
        .bind(&self.open_or_depressed_skull_fracture)
        .bind(&self.basal_skull_fracture_sign)
        .bind(&self.vomiting_two_or_more)
        .bind(&self.age_65_or_older)
        .bind(&self.retrograde_amnesia_30_min)
        .bind(&self.dangerous_mechanism)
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
            "UPDATE canadian_ct_head_rules SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, gcs_under_15_at_2h = $6, open_or_depressed_skull_fracture = $7, basal_skull_fracture_sign = $8, vomiting_two_or_more = $9, age_65_or_older = $10, retrograde_amnesia_30_min = $11, dangerous_mechanism = $12, clinical_notes = $13, patient_id = $14, clinician_id = $15, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.gcs_under_15_at_2h)
        .bind(&self.open_or_depressed_skull_fracture)
        .bind(&self.basal_skull_fracture_sign)
        .bind(&self.vomiting_two_or_more)
        .bind(&self.age_65_or_older)
        .bind(&self.retrograde_amnesia_30_min)
        .bind(&self.dangerous_mechanism)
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
    pub gcs_under_15_at_2h: PatchValue<String>,
    #[serde(default)]
    pub open_or_depressed_skull_fracture: PatchValue<String>,
    #[serde(default)]
    pub basal_skull_fracture_sign: PatchValue<String>,
    #[serde(default)]
    pub vomiting_two_or_more: PatchValue<String>,
    #[serde(default)]
    pub age_65_or_older: PatchValue<String>,
    #[serde(default)]
    pub retrograde_amnesia_30_min: PatchValue<String>,
    #[serde(default)]
    pub dangerous_mechanism: PatchValue<String>,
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
            gcs_under_15_at_2h: self.gcs_under_15_at_2h.apply(current.gcs_under_15_at_2h),
            open_or_depressed_skull_fracture: self.open_or_depressed_skull_fracture.apply(current.open_or_depressed_skull_fracture),
            basal_skull_fracture_sign: self.basal_skull_fracture_sign.apply(current.basal_skull_fracture_sign),
            vomiting_two_or_more: self.vomiting_two_or_more.apply(current.vomiting_two_or_more),
            age_65_or_older: self.age_65_or_older.apply(current.age_65_or_older),
            retrograde_amnesia_30_min: self.retrograde_amnesia_30_min.apply(current.retrograde_amnesia_30_min),
            dangerous_mechanism: self.dangerous_mechanism.apply(current.dangerous_mechanism),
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
        .prefix("api/canadian-ct-head-rule/canadian_ct_head_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
