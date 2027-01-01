#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::apgar_scores::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clinician_name: String,
    pub clinician_role: String,
    pub born_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub gestational_age_weeks: Option<f64>,
    pub mode_of_delivery: String,
    pub newborn_identifier: String,
    pub sex: String,
    pub birth_order: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub resuscitation_measures: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO apgar_scores (patient_id, clinician_id, clinician_name, \
            clinician_role, born_at, care_setting, gestational_age_weeks, mode_of_delivery, \
            newborn_identifier, sex, birth_order, resuscitation_measures, clinician_note) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.born_at)
        .bind(&self.care_setting)
        .bind(self.gestational_age_weeks)
        .bind(&self.mode_of_delivery)
        .bind(&self.newborn_identifier)
        .bind(&self.sex)
        .bind(self.birth_order)
        .bind(&self.resuscitation_measures)
        .bind(&self.clinician_note)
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
            "UPDATE apgar_scores SET patient_id = $2, clinician_id = $3, clinician_name = \
            $4, clinician_role = $5, born_at = $6, care_setting = $7, \
            gestational_age_weeks = $8, mode_of_delivery = $9, newborn_identifier = $10, \
            sex = $11, birth_order = $12, resuscitation_measures = $13, clinician_note = \
            $14, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.born_at)
        .bind(&self.care_setting)
        .bind(self.gestational_age_weeks)
        .bind(&self.mode_of_delivery)
        .bind(&self.newborn_identifier)
        .bind(&self.sex)
        .bind(self.birth_order)
        .bind(&self.resuscitation_measures)
        .bind(&self.clinician_note)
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
    pub born_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub gestational_age_weeks: PatchNullable<f64>,
    #[serde(default)]
    pub mode_of_delivery: PatchValue<String>,
    #[serde(default)]
    pub newborn_identifier: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub birth_order: PatchNullable<i32>,
    #[serde(default)]
    pub resuscitation_measures: PatchValue<String>,
    #[serde(default)]
    pub clinician_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            born_at: self.born_at.apply(current.born_at),
            care_setting: self.care_setting.apply(current.care_setting),
            gestational_age_weeks: self.gestational_age_weeks.apply(current.gestational_age_weeks),
            mode_of_delivery: self.mode_of_delivery.apply(current.mode_of_delivery),
            newborn_identifier: self.newborn_identifier.apply(current.newborn_identifier),
            sex: self.sex.apply(current.sex),
            birth_order: self.birth_order.apply(current.birth_order),
            resuscitation_measures: self.resuscitation_measures.apply(current.resuscitation_measures),
            clinician_note: self.clinician_note.apply(current.clinician_note),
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
        .prefix("api/apgar-score/apgar_scores/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
