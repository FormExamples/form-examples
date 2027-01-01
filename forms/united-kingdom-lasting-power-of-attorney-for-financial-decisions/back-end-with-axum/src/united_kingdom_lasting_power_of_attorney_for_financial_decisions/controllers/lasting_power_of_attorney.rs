//! Lasting power of attorney module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lasting_power_of_attorneys::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Decision mode.
    #[validate(length(max = TEXT_MAX))]
    pub decision_mode: String,
    /// Decision mode mixed text.
    #[validate(length(max = TEXT_MAX))]
    pub decision_mode_mixed_text: String,
    /// When attorneys can act.
    #[validate(length(max = TEXT_MAX))]
    pub when_attorneys_can_act: String,
    /// Preferences text.
    #[validate(length(max = TEXT_MAX))]
    pub preferences_text: String,
    /// Instructions text.
    #[validate(length(max = TEXT_MAX))]
    pub instructions_text: String,
    /// Legal rights acknowledged.
    pub legal_rights_acknowledged: bool,
    /// Opg reference number.
    #[validate(length(max = TEXT_MAX))]
    pub opg_reference_number: String,
    /// Opg registration date.
    #[validate(custom(function = "plausible_date"))]
    pub opg_registration_date: Option<Date>,
    /// Status.
    #[validate(length(max = TEXT_MAX))]
    pub status: String,
    /// Donor person id.
    pub donor_person_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO lasting_power_of_attorneys (decision_mode, \
            decision_mode_mixed_text, when_attorneys_can_act, preferences_text, \
            instructions_text, legal_rights_acknowledged, opg_reference_number, \
            opg_registration_date, status, donor_person_id) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8, $9, $10) RETURNING *",
        )
        .bind(&self.decision_mode)
        .bind(&self.decision_mode_mixed_text)
        .bind(&self.when_attorneys_can_act)
        .bind(&self.preferences_text)
        .bind(&self.instructions_text)
        .bind(self.legal_rights_acknowledged)
        .bind(&self.opg_reference_number)
        .bind(self.opg_registration_date)
        .bind(&self.status)
        .bind(self.donor_person_id)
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
            "UPDATE lasting_power_of_attorneys SET decision_mode = $2, \
            decision_mode_mixed_text = $3, when_attorneys_can_act = $4, preferences_text \
            = $5, instructions_text = $6, legal_rights_acknowledged = $7, \
            opg_reference_number = $8, opg_registration_date = $9, status = $10, \
            donor_person_id = $11, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(&self.decision_mode)
        .bind(&self.decision_mode_mixed_text)
        .bind(&self.when_attorneys_can_act)
        .bind(&self.preferences_text)
        .bind(&self.instructions_text)
        .bind(self.legal_rights_acknowledged)
        .bind(&self.opg_reference_number)
        .bind(self.opg_registration_date)
        .bind(&self.status)
        .bind(self.donor_person_id)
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
    pub decision_mode: PatchValue<String>,
    #[serde(default)]
    pub decision_mode_mixed_text: PatchValue<String>,
    #[serde(default)]
    pub when_attorneys_can_act: PatchValue<String>,
    #[serde(default)]
    pub preferences_text: PatchValue<String>,
    #[serde(default)]
    pub instructions_text: PatchValue<String>,
    #[serde(default)]
    pub legal_rights_acknowledged: PatchValue<bool>,
    #[serde(default)]
    pub opg_reference_number: PatchValue<String>,
    #[serde(default)]
    pub opg_registration_date: PatchNullable<Date>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub donor_person_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            decision_mode: self.decision_mode.apply(current.decision_mode),
            decision_mode_mixed_text: self.decision_mode_mixed_text.apply(current.decision_mode_mixed_text),
            when_attorneys_can_act: self.when_attorneys_can_act.apply(current.when_attorneys_can_act),
            preferences_text: self.preferences_text.apply(current.preferences_text),
            instructions_text: self.instructions_text.apply(current.instructions_text),
            legal_rights_acknowledged: self.legal_rights_acknowledged.apply(current.legal_rights_acknowledged),
            opg_reference_number: self.opg_reference_number.apply(current.opg_reference_number),
            opg_registration_date: self.opg_registration_date.apply(current.opg_registration_date),
            status: self.status.apply(current.status),
            donor_person_id: self.donor_person_id.apply(current.donor_person_id),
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
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-financial-decisions/lasting_power_of_attorneys/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
