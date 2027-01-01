#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::agile_principles_assessments::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub respondent_id: Uuid,
    pub status: String,
    pub is_anonymous: bool,
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Option<Date>,
    pub assessment_period: String,
    pub p01_customer_satisfaction: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p01_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p01_weight: f64,
    pub p02_welcome_change: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p02_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p02_weight: f64,
    pub p03_deliver_frequently: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p03_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p03_weight: f64,
    pub p04_collaboration: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p04_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p04_weight: f64,
    pub p05_motivated_individuals: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p05_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p05_weight: f64,
    pub p06_face_to_face: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p06_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p06_weight: f64,
    pub p07_working_software: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p07_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p07_weight: f64,
    pub p08_sustainable_development: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p08_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p08_weight: f64,
    pub p09_technical_excellence: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p09_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p09_weight: f64,
    pub p10_simplicity: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p10_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p10_weight: f64,
    pub p11_self_organising_teams: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p11_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p11_weight: f64,
    pub p12_regular_reflection: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub p12_comment: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub p12_weight: f64,
    #[validate(length(max = TEXT_MAX))]
    pub overall_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO agile_principles_assessments (respondent_id, status, \
            is_anonymous, assessment_date, assessment_period, p01_customer_satisfaction, \
            p01_comment, p01_weight, p02_welcome_change, p02_comment, p02_weight, \
            p03_deliver_frequently, p03_comment, p03_weight, p04_collaboration, \
            p04_comment, p04_weight, p05_motivated_individuals, p05_comment, p05_weight, \
            p06_face_to_face, p06_comment, p06_weight, p07_working_software, \
            p07_comment, p07_weight, p08_sustainable_development, p08_comment, \
            p08_weight, p09_technical_excellence, p09_comment, p09_weight, \
            p10_simplicity, p10_comment, p10_weight, p11_self_organising_teams, \
            p11_comment, p11_weight, p12_regular_reflection, p12_comment, p12_weight, \
            overall_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, \
            $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42) \
            RETURNING *",
        )
        .bind(self.respondent_id)
        .bind(&self.status)
        .bind(self.is_anonymous)
        .bind(self.assessment_date)
        .bind(&self.assessment_period)
        .bind(self.p01_customer_satisfaction)
        .bind(&self.p01_comment)
        .bind(self.p01_weight)
        .bind(self.p02_welcome_change)
        .bind(&self.p02_comment)
        .bind(self.p02_weight)
        .bind(self.p03_deliver_frequently)
        .bind(&self.p03_comment)
        .bind(self.p03_weight)
        .bind(self.p04_collaboration)
        .bind(&self.p04_comment)
        .bind(self.p04_weight)
        .bind(self.p05_motivated_individuals)
        .bind(&self.p05_comment)
        .bind(self.p05_weight)
        .bind(self.p06_face_to_face)
        .bind(&self.p06_comment)
        .bind(self.p06_weight)
        .bind(self.p07_working_software)
        .bind(&self.p07_comment)
        .bind(self.p07_weight)
        .bind(self.p08_sustainable_development)
        .bind(&self.p08_comment)
        .bind(self.p08_weight)
        .bind(self.p09_technical_excellence)
        .bind(&self.p09_comment)
        .bind(self.p09_weight)
        .bind(self.p10_simplicity)
        .bind(&self.p10_comment)
        .bind(self.p10_weight)
        .bind(self.p11_self_organising_teams)
        .bind(&self.p11_comment)
        .bind(self.p11_weight)
        .bind(self.p12_regular_reflection)
        .bind(&self.p12_comment)
        .bind(self.p12_weight)
        .bind(&self.overall_notes)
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
            "UPDATE agile_principles_assessments SET respondent_id = $2, status = $3, \
            is_anonymous = $4, assessment_date = $5, assessment_period = $6, \
            p01_customer_satisfaction = $7, p01_comment = $8, p01_weight = $9, \
            p02_welcome_change = $10, p02_comment = $11, p02_weight = $12, \
            p03_deliver_frequently = $13, p03_comment = $14, p03_weight = $15, \
            p04_collaboration = $16, p04_comment = $17, p04_weight = $18, \
            p05_motivated_individuals = $19, p05_comment = $20, p05_weight = $21, \
            p06_face_to_face = $22, p06_comment = $23, p06_weight = $24, \
            p07_working_software = $25, p07_comment = $26, p07_weight = $27, \
            p08_sustainable_development = $28, p08_comment = $29, p08_weight = $30, \
            p09_technical_excellence = $31, p09_comment = $32, p09_weight = $33, \
            p10_simplicity = $34, p10_comment = $35, p10_weight = $36, \
            p11_self_organising_teams = $37, p11_comment = $38, p11_weight = $39, \
            p12_regular_reflection = $40, p12_comment = $41, p12_weight = $42, \
            overall_notes = $43, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($44::timestamptz IS NULL OR updated_at = $44) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.respondent_id)
        .bind(&self.status)
        .bind(self.is_anonymous)
        .bind(self.assessment_date)
        .bind(&self.assessment_period)
        .bind(self.p01_customer_satisfaction)
        .bind(&self.p01_comment)
        .bind(self.p01_weight)
        .bind(self.p02_welcome_change)
        .bind(&self.p02_comment)
        .bind(self.p02_weight)
        .bind(self.p03_deliver_frequently)
        .bind(&self.p03_comment)
        .bind(self.p03_weight)
        .bind(self.p04_collaboration)
        .bind(&self.p04_comment)
        .bind(self.p04_weight)
        .bind(self.p05_motivated_individuals)
        .bind(&self.p05_comment)
        .bind(self.p05_weight)
        .bind(self.p06_face_to_face)
        .bind(&self.p06_comment)
        .bind(self.p06_weight)
        .bind(self.p07_working_software)
        .bind(&self.p07_comment)
        .bind(self.p07_weight)
        .bind(self.p08_sustainable_development)
        .bind(&self.p08_comment)
        .bind(self.p08_weight)
        .bind(self.p09_technical_excellence)
        .bind(&self.p09_comment)
        .bind(self.p09_weight)
        .bind(self.p10_simplicity)
        .bind(&self.p10_comment)
        .bind(self.p10_weight)
        .bind(self.p11_self_organising_teams)
        .bind(&self.p11_comment)
        .bind(self.p11_weight)
        .bind(self.p12_regular_reflection)
        .bind(&self.p12_comment)
        .bind(self.p12_weight)
        .bind(&self.overall_notes)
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
    pub respondent_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub is_anonymous: PatchValue<bool>,
    #[serde(default)]
    pub assessment_date: PatchNullable<Date>,
    #[serde(default)]
    pub assessment_period: PatchValue<String>,
    #[serde(default)]
    pub p01_customer_satisfaction: PatchNullable<i32>,
    #[serde(default)]
    pub p01_comment: PatchValue<String>,
    #[serde(default)]
    pub p01_weight: PatchValue<f64>,
    #[serde(default)]
    pub p02_welcome_change: PatchNullable<i32>,
    #[serde(default)]
    pub p02_comment: PatchValue<String>,
    #[serde(default)]
    pub p02_weight: PatchValue<f64>,
    #[serde(default)]
    pub p03_deliver_frequently: PatchNullable<i32>,
    #[serde(default)]
    pub p03_comment: PatchValue<String>,
    #[serde(default)]
    pub p03_weight: PatchValue<f64>,
    #[serde(default)]
    pub p04_collaboration: PatchNullable<i32>,
    #[serde(default)]
    pub p04_comment: PatchValue<String>,
    #[serde(default)]
    pub p04_weight: PatchValue<f64>,
    #[serde(default)]
    pub p05_motivated_individuals: PatchNullable<i32>,
    #[serde(default)]
    pub p05_comment: PatchValue<String>,
    #[serde(default)]
    pub p05_weight: PatchValue<f64>,
    #[serde(default)]
    pub p06_face_to_face: PatchNullable<i32>,
    #[serde(default)]
    pub p06_comment: PatchValue<String>,
    #[serde(default)]
    pub p06_weight: PatchValue<f64>,
    #[serde(default)]
    pub p07_working_software: PatchNullable<i32>,
    #[serde(default)]
    pub p07_comment: PatchValue<String>,
    #[serde(default)]
    pub p07_weight: PatchValue<f64>,
    #[serde(default)]
    pub p08_sustainable_development: PatchNullable<i32>,
    #[serde(default)]
    pub p08_comment: PatchValue<String>,
    #[serde(default)]
    pub p08_weight: PatchValue<f64>,
    #[serde(default)]
    pub p09_technical_excellence: PatchNullable<i32>,
    #[serde(default)]
    pub p09_comment: PatchValue<String>,
    #[serde(default)]
    pub p09_weight: PatchValue<f64>,
    #[serde(default)]
    pub p10_simplicity: PatchNullable<i32>,
    #[serde(default)]
    pub p10_comment: PatchValue<String>,
    #[serde(default)]
    pub p10_weight: PatchValue<f64>,
    #[serde(default)]
    pub p11_self_organising_teams: PatchNullable<i32>,
    #[serde(default)]
    pub p11_comment: PatchValue<String>,
    #[serde(default)]
    pub p11_weight: PatchValue<f64>,
    #[serde(default)]
    pub p12_regular_reflection: PatchNullable<i32>,
    #[serde(default)]
    pub p12_comment: PatchValue<String>,
    #[serde(default)]
    pub p12_weight: PatchValue<f64>,
    #[serde(default)]
    pub overall_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            respondent_id: self.respondent_id.apply(current.respondent_id),
            status: self.status.apply(current.status),
            is_anonymous: self.is_anonymous.apply(current.is_anonymous),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            assessment_period: self.assessment_period.apply(current.assessment_period),
            p01_customer_satisfaction: self.p01_customer_satisfaction.apply(current.p01_customer_satisfaction),
            p01_comment: self.p01_comment.apply(current.p01_comment),
            p01_weight: self.p01_weight.apply(current.p01_weight),
            p02_welcome_change: self.p02_welcome_change.apply(current.p02_welcome_change),
            p02_comment: self.p02_comment.apply(current.p02_comment),
            p02_weight: self.p02_weight.apply(current.p02_weight),
            p03_deliver_frequently: self.p03_deliver_frequently.apply(current.p03_deliver_frequently),
            p03_comment: self.p03_comment.apply(current.p03_comment),
            p03_weight: self.p03_weight.apply(current.p03_weight),
            p04_collaboration: self.p04_collaboration.apply(current.p04_collaboration),
            p04_comment: self.p04_comment.apply(current.p04_comment),
            p04_weight: self.p04_weight.apply(current.p04_weight),
            p05_motivated_individuals: self.p05_motivated_individuals.apply(current.p05_motivated_individuals),
            p05_comment: self.p05_comment.apply(current.p05_comment),
            p05_weight: self.p05_weight.apply(current.p05_weight),
            p06_face_to_face: self.p06_face_to_face.apply(current.p06_face_to_face),
            p06_comment: self.p06_comment.apply(current.p06_comment),
            p06_weight: self.p06_weight.apply(current.p06_weight),
            p07_working_software: self.p07_working_software.apply(current.p07_working_software),
            p07_comment: self.p07_comment.apply(current.p07_comment),
            p07_weight: self.p07_weight.apply(current.p07_weight),
            p08_sustainable_development: self.p08_sustainable_development.apply(current.p08_sustainable_development),
            p08_comment: self.p08_comment.apply(current.p08_comment),
            p08_weight: self.p08_weight.apply(current.p08_weight),
            p09_technical_excellence: self.p09_technical_excellence.apply(current.p09_technical_excellence),
            p09_comment: self.p09_comment.apply(current.p09_comment),
            p09_weight: self.p09_weight.apply(current.p09_weight),
            p10_simplicity: self.p10_simplicity.apply(current.p10_simplicity),
            p10_comment: self.p10_comment.apply(current.p10_comment),
            p10_weight: self.p10_weight.apply(current.p10_weight),
            p11_self_organising_teams: self.p11_self_organising_teams.apply(current.p11_self_organising_teams),
            p11_comment: self.p11_comment.apply(current.p11_comment),
            p11_weight: self.p11_weight.apply(current.p11_weight),
            p12_regular_reflection: self.p12_regular_reflection.apply(current.p12_regular_reflection),
            p12_comment: self.p12_comment.apply(current.p12_comment),
            p12_weight: self.p12_weight.apply(current.p12_weight),
            overall_notes: self.overall_notes.apply(current.overall_notes),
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
        .prefix("api/agile-principles-assessment/agile_principles_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
