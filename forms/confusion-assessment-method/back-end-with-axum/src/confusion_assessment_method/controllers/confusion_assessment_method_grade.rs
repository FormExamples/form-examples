#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::confusion_assessment_method_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub confusion_assessment_method_id: Uuid,
    pub classification: String,
    pub delirium_present: Option<bool>,
    pub feature_1_positive: Option<bool>,
    pub feature_2_positive: Option<bool>,
    pub feature_3_positive: Option<bool>,
    pub feature_4_positive: Option<bool>,
    #[validate(length(max = TEXT_MAX))]
    pub positive_features: String,
    pub motoric_subtype: String,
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
            "INSERT INTO confusion_assessment_method_grades \
            (confusion_assessment_method_id, classification, delirium_present, \
            feature_1_positive, feature_2_positive, feature_3_positive, \
            feature_4_positive, positive_features, motoric_subtype, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            COALESCE($11, FALSE), COALESCE($12, '[]')) RETURNING *",
        )
        .bind(self.confusion_assessment_method_id)
        .bind(&self.classification)
        .bind(self.delirium_present)
        .bind(self.feature_1_positive)
        .bind(self.feature_2_positive)
        .bind(self.feature_3_positive)
        .bind(self.feature_4_positive)
        .bind(&self.positive_features)
        .bind(&self.motoric_subtype)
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
            "UPDATE confusion_assessment_method_grades SET confusion_assessment_method_id \
            = $2, classification = $3, delirium_present = $4, feature_1_positive = $5, \
            feature_2_positive = $6, feature_3_positive = $7, feature_4_positive = $8, \
            positive_features = $9, motoric_subtype = $10, graded_at = $11, provisional \
            = COALESCE($12, provisional), missing_items = COALESCE($13, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($14::timestamptz IS NULL OR updated_at = $14) RETURNING *",
        )
        .bind(id)
        .bind(self.confusion_assessment_method_id)
        .bind(&self.classification)
        .bind(self.delirium_present)
        .bind(self.feature_1_positive)
        .bind(self.feature_2_positive)
        .bind(self.feature_3_positive)
        .bind(self.feature_4_positive)
        .bind(&self.positive_features)
        .bind(&self.motoric_subtype)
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
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub confusion_assessment_method_id: PatchValue<Uuid>,
    #[serde(default)]
    pub classification: PatchValue<String>,
    #[serde(default)]
    pub delirium_present: PatchNullable<bool>,
    #[serde(default)]
    pub feature_1_positive: PatchNullable<bool>,
    #[serde(default)]
    pub feature_2_positive: PatchNullable<bool>,
    #[serde(default)]
    pub feature_3_positive: PatchNullable<bool>,
    #[serde(default)]
    pub feature_4_positive: PatchNullable<bool>,
    #[serde(default)]
    pub positive_features: PatchValue<String>,
    #[serde(default)]
    pub motoric_subtype: PatchValue<String>,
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
            confusion_assessment_method_id: self.confusion_assessment_method_id.apply(current.confusion_assessment_method_id),
            classification: self.classification.apply(current.classification),
            delirium_present: self.delirium_present.apply(current.delirium_present),
            feature_1_positive: self.feature_1_positive.apply(current.feature_1_positive),
            feature_2_positive: self.feature_2_positive.apply(current.feature_2_positive),
            feature_3_positive: self.feature_3_positive.apply(current.feature_3_positive),
            feature_4_positive: self.feature_4_positive.apply(current.feature_4_positive),
            positive_features: self.positive_features.apply(current.positive_features),
            motoric_subtype: self.motoric_subtype.apply(current.motoric_subtype),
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
        .prefix("api/confusion-assessment-method/confusion_assessment_method_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
