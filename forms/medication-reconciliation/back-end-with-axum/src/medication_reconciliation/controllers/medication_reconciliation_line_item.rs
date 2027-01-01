#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medication_reconciliation_line_items::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub medication_reconciliation_id: Uuid,
    pub list_source: String,
    #[validate(length(max = TEXT_MAX))]
    pub drug_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub form: String,
    #[validate(length(max = TEXT_MAX))]
    pub dose: String,
    pub route: String,
    #[validate(length(max = TEXT_MAX))]
    pub frequency: String,
    #[validate(length(max = TEXT_MAX))]
    pub indication: String,
    pub high_risk_class: String,
    pub adherence: String,
    pub source_type: String,
    pub status: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medication_reconciliation_line_items (medication_reconciliation_id, \
            list_source, drug_name, form, dose, route, frequency, indication, \
            high_risk_class, adherence, source_type, status) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12) RETURNING *",
        )
        .bind(self.medication_reconciliation_id)
        .bind(&self.list_source)
        .bind(&self.drug_name)
        .bind(&self.form)
        .bind(&self.dose)
        .bind(&self.route)
        .bind(&self.frequency)
        .bind(&self.indication)
        .bind(&self.high_risk_class)
        .bind(&self.adherence)
        .bind(&self.source_type)
        .bind(&self.status)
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
            "UPDATE medication_reconciliation_line_items SET medication_reconciliation_id \
            = $2, list_source = $3, drug_name = $4, form = $5, dose = $6, route = $7, \
            frequency = $8, indication = $9, high_risk_class = $10, adherence = $11, \
            source_type = $12, status = $13, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($14::timestamptz IS NULL OR updated_at = $14) RETURNING *",
        )
        .bind(id)
        .bind(self.medication_reconciliation_id)
        .bind(&self.list_source)
        .bind(&self.drug_name)
        .bind(&self.form)
        .bind(&self.dose)
        .bind(&self.route)
        .bind(&self.frequency)
        .bind(&self.indication)
        .bind(&self.high_risk_class)
        .bind(&self.adherence)
        .bind(&self.source_type)
        .bind(&self.status)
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
    pub medication_reconciliation_id: PatchValue<Uuid>,
    #[serde(default)]
    pub list_source: PatchValue<String>,
    #[serde(default)]
    pub drug_name: PatchValue<String>,
    #[serde(default)]
    pub form: PatchValue<String>,
    #[serde(default)]
    pub dose: PatchValue<String>,
    #[serde(default)]
    pub route: PatchValue<String>,
    #[serde(default)]
    pub frequency: PatchValue<String>,
    #[serde(default)]
    pub indication: PatchValue<String>,
    #[serde(default)]
    pub high_risk_class: PatchValue<String>,
    #[serde(default)]
    pub adherence: PatchValue<String>,
    #[serde(default)]
    pub source_type: PatchValue<String>,
    #[serde(default)]
    pub status: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            medication_reconciliation_id: self.medication_reconciliation_id.apply(current.medication_reconciliation_id),
            list_source: self.list_source.apply(current.list_source),
            drug_name: self.drug_name.apply(current.drug_name),
            form: self.form.apply(current.form),
            dose: self.dose.apply(current.dose),
            route: self.route.apply(current.route),
            frequency: self.frequency.apply(current.frequency),
            indication: self.indication.apply(current.indication),
            high_risk_class: self.high_risk_class.apply(current.high_risk_class),
            adherence: self.adherence.apply(current.adherence),
            source_type: self.source_type.apply(current.source_type),
            status: self.status.apply(current.status),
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
        .prefix("api/medication-reconciliation/medication_reconciliation_line_items/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
