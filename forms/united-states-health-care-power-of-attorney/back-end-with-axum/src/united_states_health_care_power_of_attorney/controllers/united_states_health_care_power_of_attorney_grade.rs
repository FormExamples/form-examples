#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_states_health_care_power_of_attorney_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub united_states_health_care_power_of_attorney_id: Uuid,
    pub readiness_class: String,
    #[validate(length(max = TEXT_MAX))]
    pub rule_set_name: String,
    pub execution_risk: String,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub missing_count: Option<i32>,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO united_states_health_care_power_of_attorney_grades \
            (united_states_health_care_power_of_attorney_id, readiness_class, \
            rule_set_name, execution_risk, graded_at, missing_count, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, COALESCE($6, 0), COALESCE($7, \
            FALSE), COALESCE($8, '[]')) RETURNING *",
        )
        .bind(self.united_states_health_care_power_of_attorney_id)
        .bind(&self.readiness_class)
        .bind(&self.rule_set_name)
        .bind(&self.execution_risk)
        .bind(self.graded_at)
        .bind(self.missing_count)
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
            "UPDATE united_states_health_care_power_of_attorney_grades SET \
            united_states_health_care_power_of_attorney_id = $2, readiness_class = $3, \
            rule_set_name = $4, execution_risk = $5, graded_at = $6, missing_count = \
            COALESCE($7, missing_count), provisional = COALESCE($8, provisional), \
            missing_items = COALESCE($9, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.united_states_health_care_power_of_attorney_id)
        .bind(&self.readiness_class)
        .bind(&self.rule_set_name)
        .bind(&self.execution_risk)
        .bind(self.graded_at)
        .bind(self.missing_count)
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
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub united_states_health_care_power_of_attorney_id: PatchValue<Uuid>,
    #[serde(default)]
    pub readiness_class: PatchValue<String>,
    #[serde(default)]
    pub rule_set_name: PatchValue<String>,
    #[serde(default)]
    pub execution_risk: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub missing_count: PatchValue<i32>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            united_states_health_care_power_of_attorney_id: self.united_states_health_care_power_of_attorney_id.apply(current.united_states_health_care_power_of_attorney_id),
            readiness_class: self.readiness_class.apply(current.readiness_class),
            rule_set_name: self.rule_set_name.apply(current.rule_set_name),
            execution_risk: self.execution_risk.apply(current.execution_risk),
            graded_at: self.graded_at.apply(current.graded_at),
            missing_count: Some(self.missing_count.apply(current.missing_count)),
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
        .prefix("api/united-states-health-care-power-of-attorney/united_states_health_care_power_of_attorney_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
