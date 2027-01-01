#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::ward_round_note_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub ward_round_note_id: Uuid,
    pub status: String,
    pub completeness_percent: Option<i32>,
    pub header_documented: String,
    pub problems_documented: String,
    pub examination_documented: String,
    pub investigations_documented: String,
    pub vte_documented: String,
    pub medication_documented: String,
    pub plan_documented: String,
    pub escalation_documented: String,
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
            "INSERT INTO ward_round_note_grades (ward_round_note_id, status, \
            completeness_percent, header_documented, problems_documented, \
            examination_documented, investigations_documented, vte_documented, \
            medication_documented, plan_documented, escalation_documented, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, COALESCE($13, FALSE), COALESCE($14, '[]')) RETURNING *",
        )
        .bind(self.ward_round_note_id)
        .bind(&self.status)
        .bind(self.completeness_percent)
        .bind(&self.header_documented)
        .bind(&self.problems_documented)
        .bind(&self.examination_documented)
        .bind(&self.investigations_documented)
        .bind(&self.vte_documented)
        .bind(&self.medication_documented)
        .bind(&self.plan_documented)
        .bind(&self.escalation_documented)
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
            "UPDATE ward_round_note_grades SET ward_round_note_id = $2, status = $3, \
            completeness_percent = $4, header_documented = $5, problems_documented = $6, \
            examination_documented = $7, investigations_documented = $8, vte_documented \
            = $9, medication_documented = $10, plan_documented = $11, \
            escalation_documented = $12, graded_at = $13, provisional = COALESCE($14, \
            provisional), missing_items = COALESCE($15, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(self.ward_round_note_id)
        .bind(&self.status)
        .bind(self.completeness_percent)
        .bind(&self.header_documented)
        .bind(&self.problems_documented)
        .bind(&self.examination_documented)
        .bind(&self.investigations_documented)
        .bind(&self.vte_documented)
        .bind(&self.medication_documented)
        .bind(&self.plan_documented)
        .bind(&self.escalation_documented)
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
    pub ward_round_note_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub completeness_percent: PatchNullable<i32>,
    #[serde(default)]
    pub header_documented: PatchValue<String>,
    #[serde(default)]
    pub problems_documented: PatchValue<String>,
    #[serde(default)]
    pub examination_documented: PatchValue<String>,
    #[serde(default)]
    pub investigations_documented: PatchValue<String>,
    #[serde(default)]
    pub vte_documented: PatchValue<String>,
    #[serde(default)]
    pub medication_documented: PatchValue<String>,
    #[serde(default)]
    pub plan_documented: PatchValue<String>,
    #[serde(default)]
    pub escalation_documented: PatchValue<String>,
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
            ward_round_note_id: self.ward_round_note_id.apply(current.ward_round_note_id),
            status: self.status.apply(current.status),
            completeness_percent: self.completeness_percent.apply(current.completeness_percent),
            header_documented: self.header_documented.apply(current.header_documented),
            problems_documented: self.problems_documented.apply(current.problems_documented),
            examination_documented: self.examination_documented.apply(current.examination_documented),
            investigations_documented: self.investigations_documented.apply(current.investigations_documented),
            vte_documented: self.vte_documented.apply(current.vte_documented),
            medication_documented: self.medication_documented.apply(current.medication_documented),
            plan_documented: self.plan_documented.apply(current.plan_documented),
            escalation_documented: self.escalation_documented.apply(current.escalation_documented),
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
        .prefix("api/ward-round-note/ward_round_note_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
