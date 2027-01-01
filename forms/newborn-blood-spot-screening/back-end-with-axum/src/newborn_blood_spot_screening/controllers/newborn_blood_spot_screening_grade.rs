#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::newborn_blood_spot_screening_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub newborn_blood_spot_screening_id: Uuid,
    pub overall_outcome: String,
    pub referral_status: String,
    pub sample_adequate: Option<bool>,
    pub within_window: Option<bool>,
    pub avoidable_repeat: Option<bool>,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO newborn_blood_spot_screening_grades \
            (newborn_blood_spot_screening_id, overall_outcome, referral_status, \
            sample_adequate, within_window, avoidable_repeat, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, COALESCE($8, FALSE), \
            COALESCE($9, '[]')) RETURNING *",
        )
        .bind(self.newborn_blood_spot_screening_id)
        .bind(&self.overall_outcome)
        .bind(&self.referral_status)
        .bind(self.sample_adequate)
        .bind(self.within_window)
        .bind(self.avoidable_repeat)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
            "UPDATE newborn_blood_spot_screening_grades SET \
            newborn_blood_spot_screening_id = $2, overall_outcome = $3, referral_status \
            = $4, sample_adequate = $5, within_window = $6, avoidable_repeat = $7, \
            graded_at = $8, provisional = COALESCE($9, provisional), missing_items = \
            COALESCE($10, missing_items), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.newborn_blood_spot_screening_id)
        .bind(&self.overall_outcome)
        .bind(&self.referral_status)
        .bind(self.sample_adequate)
        .bind(self.within_window)
        .bind(self.avoidable_repeat)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub newborn_blood_spot_screening_id: PatchValue<Uuid>,
    #[serde(default)]
    pub overall_outcome: PatchValue<String>,
    #[serde(default)]
    pub referral_status: PatchValue<String>,
    #[serde(default)]
    pub sample_adequate: PatchNullable<bool>,
    #[serde(default)]
    pub within_window: PatchNullable<bool>,
    #[serde(default)]
    pub avoidable_repeat: PatchNullable<bool>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            newborn_blood_spot_screening_id: self.newborn_blood_spot_screening_id.apply(current.newborn_blood_spot_screening_id),
            overall_outcome: self.overall_outcome.apply(current.overall_outcome),
            referral_status: self.referral_status.apply(current.referral_status),
            sample_adequate: self.sample_adequate.apply(current.sample_adequate),
            within_window: self.within_window.apply(current.within_window),
            avoidable_repeat: self.avoidable_repeat.apply(current.avoidable_repeat),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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
        .prefix("api/newborn-blood-spot-screening/newborn_blood_spot_screening_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
