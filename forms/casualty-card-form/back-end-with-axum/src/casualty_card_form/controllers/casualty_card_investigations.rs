#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::casualty_card_investigations::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub blood_tests: String,
    #[validate(length(max = TEXT_MAX))]
    pub urinalysis: String,
    #[validate(length(max = TEXT_MAX))]
    pub pregnancy_test: String,
    #[validate(length(max = TEXT_MAX))]
    pub ecg_performed: String,
    #[validate(length(max = TEXT_MAX))]
    pub ecg_findings: String,
    #[validate(length(max = TEXT_MAX))]
    pub other_investigations: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO casualty_card_investigations (casualty_card_id, blood_tests, \
            urinalysis, pregnancy_test, ecg_performed, ecg_findings, \
            other_investigations) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(&self.blood_tests)
        .bind(&self.urinalysis)
        .bind(&self.pregnancy_test)
        .bind(&self.ecg_performed)
        .bind(&self.ecg_findings)
        .bind(&self.other_investigations)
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
            "UPDATE casualty_card_investigations SET casualty_card_id = $2, blood_tests = \
            $3, urinalysis = $4, pregnancy_test = $5, ecg_performed = $6, ecg_findings = \
            $7, other_investigations = $8, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(&self.blood_tests)
        .bind(&self.urinalysis)
        .bind(&self.pregnancy_test)
        .bind(&self.ecg_performed)
        .bind(&self.ecg_findings)
        .bind(&self.other_investigations)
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
    pub blood_tests: PatchValue<String>,
    #[serde(default)]
    pub urinalysis: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_test: PatchValue<String>,
    #[serde(default)]
    pub ecg_performed: PatchValue<String>,
    #[serde(default)]
    pub ecg_findings: PatchValue<String>,
    #[serde(default)]
    pub other_investigations: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            blood_tests: self.blood_tests.apply(current.blood_tests),
            urinalysis: self.urinalysis.apply(current.urinalysis),
            pregnancy_test: self.pregnancy_test.apply(current.pregnancy_test),
            ecg_performed: self.ecg_performed.apply(current.ecg_performed),
            ecg_findings: self.ecg_findings.apply(current.ecg_findings),
            other_investigations: self.other_investigations.apply(current.other_investigations),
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
        .prefix("api/casualty-card-form/casualty_card_investigations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
