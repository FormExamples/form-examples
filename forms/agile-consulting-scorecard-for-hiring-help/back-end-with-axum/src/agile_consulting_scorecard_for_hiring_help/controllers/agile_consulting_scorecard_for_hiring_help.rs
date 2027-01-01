#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::agile_consulting_scorecard_for_hiring_helps::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub organization_id: Uuid,
    pub respondent_id: Uuid,
    pub status: String,
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Date,
    pub submitted_at: Option<DateTimeWithTimeZone>,
    pub finalized_at: Option<DateTimeWithTimeZone>,
    pub m1_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub m1_evidence: String,
    pub m2_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub m2_evidence: String,
    pub m3_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub m3_evidence: String,
    pub m4_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub m4_evidence: String,
    pub p1_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p1_evidence: String,
    pub p2_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p2_evidence: String,
    pub p3_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p3_evidence: String,
    pub p4_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p4_evidence: String,
    pub p5_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p5_evidence: String,
    pub p6_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p6_evidence: String,
    pub p7_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p7_evidence: String,
    pub p8_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p8_evidence: String,
    pub p9_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p9_evidence: String,
    pub p10_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p10_evidence: String,
    pub p11_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p11_evidence: String,
    pub p12_done: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub p12_evidence: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO agile_consulting_scorecard_for_hiring_helps (organization_id, \
            respondent_id, status, assessment_date, submitted_at, finalized_at, m1_done, \
            m1_evidence, m2_done, m2_evidence, m3_done, m3_evidence, m4_done, \
            m4_evidence, p1_done, p1_evidence, p2_done, p2_evidence, p3_done, \
            p3_evidence, p4_done, p4_evidence, p5_done, p5_evidence, p6_done, \
            p6_evidence, p7_done, p7_evidence, p8_done, p8_evidence, p9_done, \
            p9_evidence, p10_done, p10_evidence, p11_done, p11_evidence, p12_done, \
            p12_evidence) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, \
            $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38) RETURNING *",
        )
        .bind(self.organization_id)
        .bind(self.respondent_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(self.submitted_at)
        .bind(self.finalized_at)
        .bind(self.m1_done)
        .bind(&self.m1_evidence)
        .bind(self.m2_done)
        .bind(&self.m2_evidence)
        .bind(self.m3_done)
        .bind(&self.m3_evidence)
        .bind(self.m4_done)
        .bind(&self.m4_evidence)
        .bind(self.p1_done)
        .bind(&self.p1_evidence)
        .bind(self.p2_done)
        .bind(&self.p2_evidence)
        .bind(self.p3_done)
        .bind(&self.p3_evidence)
        .bind(self.p4_done)
        .bind(&self.p4_evidence)
        .bind(self.p5_done)
        .bind(&self.p5_evidence)
        .bind(self.p6_done)
        .bind(&self.p6_evidence)
        .bind(self.p7_done)
        .bind(&self.p7_evidence)
        .bind(self.p8_done)
        .bind(&self.p8_evidence)
        .bind(self.p9_done)
        .bind(&self.p9_evidence)
        .bind(self.p10_done)
        .bind(&self.p10_evidence)
        .bind(self.p11_done)
        .bind(&self.p11_evidence)
        .bind(self.p12_done)
        .bind(&self.p12_evidence)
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
            "UPDATE agile_consulting_scorecard_for_hiring_helps SET organization_id = $2, \
            respondent_id = $3, status = $4, assessment_date = $5, submitted_at = $6, \
            finalized_at = $7, m1_done = $8, m1_evidence = $9, m2_done = $10, \
            m2_evidence = $11, m3_done = $12, m3_evidence = $13, m4_done = $14, \
            m4_evidence = $15, p1_done = $16, p1_evidence = $17, p2_done = $18, \
            p2_evidence = $19, p3_done = $20, p3_evidence = $21, p4_done = $22, \
            p4_evidence = $23, p5_done = $24, p5_evidence = $25, p6_done = $26, \
            p6_evidence = $27, p7_done = $28, p7_evidence = $29, p8_done = $30, \
            p8_evidence = $31, p9_done = $32, p9_evidence = $33, p10_done = $34, \
            p10_evidence = $35, p11_done = $36, p11_evidence = $37, p12_done = $38, \
            p12_evidence = $39, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($40::timestamptz IS NULL OR updated_at = $40) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.organization_id)
        .bind(self.respondent_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(self.submitted_at)
        .bind(self.finalized_at)
        .bind(self.m1_done)
        .bind(&self.m1_evidence)
        .bind(self.m2_done)
        .bind(&self.m2_evidence)
        .bind(self.m3_done)
        .bind(&self.m3_evidence)
        .bind(self.m4_done)
        .bind(&self.m4_evidence)
        .bind(self.p1_done)
        .bind(&self.p1_evidence)
        .bind(self.p2_done)
        .bind(&self.p2_evidence)
        .bind(self.p3_done)
        .bind(&self.p3_evidence)
        .bind(self.p4_done)
        .bind(&self.p4_evidence)
        .bind(self.p5_done)
        .bind(&self.p5_evidence)
        .bind(self.p6_done)
        .bind(&self.p6_evidence)
        .bind(self.p7_done)
        .bind(&self.p7_evidence)
        .bind(self.p8_done)
        .bind(&self.p8_evidence)
        .bind(self.p9_done)
        .bind(&self.p9_evidence)
        .bind(self.p10_done)
        .bind(&self.p10_evidence)
        .bind(self.p11_done)
        .bind(&self.p11_evidence)
        .bind(self.p12_done)
        .bind(&self.p12_evidence)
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
    pub organization_id: PatchValue<Uuid>,
    #[serde(default)]
    pub respondent_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub assessment_date: PatchValue<Date>,
    #[serde(default)]
    pub submitted_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub finalized_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub m1_done: PatchNullable<bool>,
    #[serde(default)]
    pub m1_evidence: PatchValue<String>,
    #[serde(default)]
    pub m2_done: PatchNullable<bool>,
    #[serde(default)]
    pub m2_evidence: PatchValue<String>,
    #[serde(default)]
    pub m3_done: PatchNullable<bool>,
    #[serde(default)]
    pub m3_evidence: PatchValue<String>,
    #[serde(default)]
    pub m4_done: PatchNullable<bool>,
    #[serde(default)]
    pub m4_evidence: PatchValue<String>,
    #[serde(default)]
    pub p1_done: PatchNullable<bool>,
    #[serde(default)]
    pub p1_evidence: PatchValue<String>,
    #[serde(default)]
    pub p2_done: PatchNullable<bool>,
    #[serde(default)]
    pub p2_evidence: PatchValue<String>,
    #[serde(default)]
    pub p3_done: PatchNullable<bool>,
    #[serde(default)]
    pub p3_evidence: PatchValue<String>,
    #[serde(default)]
    pub p4_done: PatchNullable<bool>,
    #[serde(default)]
    pub p4_evidence: PatchValue<String>,
    #[serde(default)]
    pub p5_done: PatchNullable<bool>,
    #[serde(default)]
    pub p5_evidence: PatchValue<String>,
    #[serde(default)]
    pub p6_done: PatchNullable<bool>,
    #[serde(default)]
    pub p6_evidence: PatchValue<String>,
    #[serde(default)]
    pub p7_done: PatchNullable<bool>,
    #[serde(default)]
    pub p7_evidence: PatchValue<String>,
    #[serde(default)]
    pub p8_done: PatchNullable<bool>,
    #[serde(default)]
    pub p8_evidence: PatchValue<String>,
    #[serde(default)]
    pub p9_done: PatchNullable<bool>,
    #[serde(default)]
    pub p9_evidence: PatchValue<String>,
    #[serde(default)]
    pub p10_done: PatchNullable<bool>,
    #[serde(default)]
    pub p10_evidence: PatchValue<String>,
    #[serde(default)]
    pub p11_done: PatchNullable<bool>,
    #[serde(default)]
    pub p11_evidence: PatchValue<String>,
    #[serde(default)]
    pub p12_done: PatchNullable<bool>,
    #[serde(default)]
    pub p12_evidence: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            organization_id: self.organization_id.apply(current.organization_id),
            respondent_id: self.respondent_id.apply(current.respondent_id),
            status: self.status.apply(current.status),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            submitted_at: self.submitted_at.apply(current.submitted_at),
            finalized_at: self.finalized_at.apply(current.finalized_at),
            m1_done: self.m1_done.apply(current.m1_done),
            m1_evidence: self.m1_evidence.apply(current.m1_evidence),
            m2_done: self.m2_done.apply(current.m2_done),
            m2_evidence: self.m2_evidence.apply(current.m2_evidence),
            m3_done: self.m3_done.apply(current.m3_done),
            m3_evidence: self.m3_evidence.apply(current.m3_evidence),
            m4_done: self.m4_done.apply(current.m4_done),
            m4_evidence: self.m4_evidence.apply(current.m4_evidence),
            p1_done: self.p1_done.apply(current.p1_done),
            p1_evidence: self.p1_evidence.apply(current.p1_evidence),
            p2_done: self.p2_done.apply(current.p2_done),
            p2_evidence: self.p2_evidence.apply(current.p2_evidence),
            p3_done: self.p3_done.apply(current.p3_done),
            p3_evidence: self.p3_evidence.apply(current.p3_evidence),
            p4_done: self.p4_done.apply(current.p4_done),
            p4_evidence: self.p4_evidence.apply(current.p4_evidence),
            p5_done: self.p5_done.apply(current.p5_done),
            p5_evidence: self.p5_evidence.apply(current.p5_evidence),
            p6_done: self.p6_done.apply(current.p6_done),
            p6_evidence: self.p6_evidence.apply(current.p6_evidence),
            p7_done: self.p7_done.apply(current.p7_done),
            p7_evidence: self.p7_evidence.apply(current.p7_evidence),
            p8_done: self.p8_done.apply(current.p8_done),
            p8_evidence: self.p8_evidence.apply(current.p8_evidence),
            p9_done: self.p9_done.apply(current.p9_done),
            p9_evidence: self.p9_evidence.apply(current.p9_evidence),
            p10_done: self.p10_done.apply(current.p10_done),
            p10_evidence: self.p10_evidence.apply(current.p10_evidence),
            p11_done: self.p11_done.apply(current.p11_done),
            p11_evidence: self.p11_evidence.apply(current.p11_evidence),
            p12_done: self.p12_done.apply(current.p12_done),
            p12_evidence: self.p12_evidence.apply(current.p12_evidence),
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
        .prefix("api/agile-consulting-scorecard-for-hiring-help/agile_consulting_scorecard_for_hiring_helps/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
