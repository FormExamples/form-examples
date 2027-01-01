#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::patient_allergies::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub allergy_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub reaction: String,
    #[validate(length(max = TEXT_MAX))]
    pub severity: String,
    #[validate(length(max = TEXT_MAX))]
    pub kind: String,
    #[validate(length(max = TEXT_MAX))]
    pub diagnosis_method: String,
    #[validate(custom(function = "plausible_date"))]
    pub onset_on: Option<Date>,
    pub adrenaline_auto_injector: bool,
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patient_allergies (patient_id, allergy_id, reaction, severity, \
            kind, diagnosis_method, onset_on, adrenaline_auto_injector, notes) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.allergy_id)
        .bind(&self.reaction)
        .bind(&self.severity)
        .bind(&self.kind)
        .bind(&self.diagnosis_method)
        .bind(self.onset_on)
        .bind(self.adrenaline_auto_injector)
        .bind(&self.notes)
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
            "UPDATE patient_allergies SET patient_id = $2, allergy_id = $3, reaction = \
            $4, severity = $5, kind = $6, diagnosis_method = $7, onset_on = $8, \
            adrenaline_auto_injector = $9, notes = $10, updated_at = now() WHERE id = $1 \
            AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.allergy_id)
        .bind(&self.reaction)
        .bind(&self.severity)
        .bind(&self.kind)
        .bind(&self.diagnosis_method)
        .bind(self.onset_on)
        .bind(self.adrenaline_auto_injector)
        .bind(&self.notes)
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
    pub allergy_id: PatchValue<Uuid>,
    #[serde(default)]
    pub reaction: PatchValue<String>,
    #[serde(default)]
    pub severity: PatchValue<String>,
    #[serde(default)]
    pub kind: PatchValue<String>,
    #[serde(default)]
    pub diagnosis_method: PatchValue<String>,
    #[serde(default)]
    pub onset_on: PatchNullable<Date>,
    #[serde(default)]
    pub adrenaline_auto_injector: PatchValue<bool>,
    #[serde(default)]
    pub notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            allergy_id: self.allergy_id.apply(current.allergy_id),
            reaction: self.reaction.apply(current.reaction),
            severity: self.severity.apply(current.severity),
            kind: self.kind.apply(current.kind),
            diagnosis_method: self.diagnosis_method.apply(current.diagnosis_method),
            onset_on: self.onset_on.apply(current.onset_on),
            adrenaline_auto_injector: self.adrenaline_auto_injector.apply(current.adrenaline_auto_injector),
            notes: self.notes.apply(current.notes),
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
        .prefix("api/perioperative-optimization/patient_allergies/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
