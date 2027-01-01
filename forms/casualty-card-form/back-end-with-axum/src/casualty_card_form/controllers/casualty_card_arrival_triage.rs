#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::casualty_card_arrival_triages::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub attendance_category: String,
    #[validate(length(max = TEXT_MAX))]
    pub arrival_mode: String,
    #[validate(length(max = TEXT_MAX))]
    pub referral_source: String,
    #[validate(length(max = TEXT_MAX))]
    pub ambulance_incident_number: String,
    pub triage_time: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub triage_nurse: String,
    #[validate(length(max = TEXT_MAX))]
    pub mts_flowchart: String,
    #[validate(length(max = TEXT_MAX))]
    pub mts_category: String,
    #[validate(length(max = TEXT_MAX))]
    pub mts_discriminator: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO casualty_card_arrival_triages (casualty_card_id, \
            attendance_category, arrival_mode, referral_source, \
            ambulance_incident_number, triage_time, triage_nurse, mts_flowchart, \
            mts_category, mts_discriminator) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            $10) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(&self.attendance_category)
        .bind(&self.arrival_mode)
        .bind(&self.referral_source)
        .bind(&self.ambulance_incident_number)
        .bind(self.triage_time)
        .bind(&self.triage_nurse)
        .bind(&self.mts_flowchart)
        .bind(&self.mts_category)
        .bind(&self.mts_discriminator)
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
            "UPDATE casualty_card_arrival_triages SET casualty_card_id = $2, \
            attendance_category = $3, arrival_mode = $4, referral_source = $5, \
            ambulance_incident_number = $6, triage_time = $7, triage_nurse = $8, \
            mts_flowchart = $9, mts_category = $10, mts_discriminator = $11, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(&self.attendance_category)
        .bind(&self.arrival_mode)
        .bind(&self.referral_source)
        .bind(&self.ambulance_incident_number)
        .bind(self.triage_time)
        .bind(&self.triage_nurse)
        .bind(&self.mts_flowchart)
        .bind(&self.mts_category)
        .bind(&self.mts_discriminator)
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
    pub casualty_card_id: PatchValue<Uuid>,
    #[serde(default)]
    pub attendance_category: PatchValue<String>,
    #[serde(default)]
    pub arrival_mode: PatchValue<String>,
    #[serde(default)]
    pub referral_source: PatchValue<String>,
    #[serde(default)]
    pub ambulance_incident_number: PatchValue<String>,
    #[serde(default)]
    pub triage_time: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub triage_nurse: PatchValue<String>,
    #[serde(default)]
    pub mts_flowchart: PatchValue<String>,
    #[serde(default)]
    pub mts_category: PatchValue<String>,
    #[serde(default)]
    pub mts_discriminator: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            attendance_category: self.attendance_category.apply(current.attendance_category),
            arrival_mode: self.arrival_mode.apply(current.arrival_mode),
            referral_source: self.referral_source.apply(current.referral_source),
            ambulance_incident_number: self.ambulance_incident_number.apply(current.ambulance_incident_number),
            triage_time: self.triage_time.apply(current.triage_time),
            triage_nurse: self.triage_nurse.apply(current.triage_nurse),
            mts_flowchart: self.mts_flowchart.apply(current.mts_flowchart),
            mts_category: self.mts_category.apply(current.mts_category),
            mts_discriminator: self.mts_discriminator.apply(current.mts_discriminator),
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
        .prefix("api/casualty-card-form/casualty_card_arrival_triages/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
