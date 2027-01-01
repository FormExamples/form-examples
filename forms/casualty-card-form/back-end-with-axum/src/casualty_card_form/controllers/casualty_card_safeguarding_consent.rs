#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::casualty_card_safeguarding_consents::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub safeguarding_concern: String,
    #[validate(length(max = TEXT_MAX))]
    pub safeguarding_type: String,
    #[validate(length(max = TEXT_MAX))]
    pub referral_made: String,
    #[validate(length(max = TEXT_MAX))]
    pub mental_capacity_assessment: String,
    #[validate(length(max = TEXT_MAX))]
    pub mental_health_act_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub consent_for_treatment: String,
    #[validate(length(max = TEXT_MAX))]
    pub completed_by_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub completed_by_role: String,
    #[validate(length(max = TEXT_MAX))]
    pub completed_by_gmc_number: String,
    #[validate(length(max = TEXT_MAX))]
    pub senior_reviewing_clinician: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO casualty_card_safeguarding_consents (casualty_card_id, \
            safeguarding_concern, safeguarding_type, referral_made, \
            mental_capacity_assessment, mental_health_act_status, consent_for_treatment, \
            completed_by_name, completed_by_role, completed_by_gmc_number, \
            senior_reviewing_clinician) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(&self.safeguarding_concern)
        .bind(&self.safeguarding_type)
        .bind(&self.referral_made)
        .bind(&self.mental_capacity_assessment)
        .bind(&self.mental_health_act_status)
        .bind(&self.consent_for_treatment)
        .bind(&self.completed_by_name)
        .bind(&self.completed_by_role)
        .bind(&self.completed_by_gmc_number)
        .bind(&self.senior_reviewing_clinician)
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
            "UPDATE casualty_card_safeguarding_consents SET casualty_card_id = $2, \
            safeguarding_concern = $3, safeguarding_type = $4, referral_made = $5, \
            mental_capacity_assessment = $6, mental_health_act_status = $7, \
            consent_for_treatment = $8, completed_by_name = $9, completed_by_role = $10, \
            completed_by_gmc_number = $11, senior_reviewing_clinician = $12, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(&self.safeguarding_concern)
        .bind(&self.safeguarding_type)
        .bind(&self.referral_made)
        .bind(&self.mental_capacity_assessment)
        .bind(&self.mental_health_act_status)
        .bind(&self.consent_for_treatment)
        .bind(&self.completed_by_name)
        .bind(&self.completed_by_role)
        .bind(&self.completed_by_gmc_number)
        .bind(&self.senior_reviewing_clinician)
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
    pub safeguarding_concern: PatchValue<String>,
    #[serde(default)]
    pub safeguarding_type: PatchValue<String>,
    #[serde(default)]
    pub referral_made: PatchValue<String>,
    #[serde(default)]
    pub mental_capacity_assessment: PatchValue<String>,
    #[serde(default)]
    pub mental_health_act_status: PatchValue<String>,
    #[serde(default)]
    pub consent_for_treatment: PatchValue<String>,
    #[serde(default)]
    pub completed_by_name: PatchValue<String>,
    #[serde(default)]
    pub completed_by_role: PatchValue<String>,
    #[serde(default)]
    pub completed_by_gmc_number: PatchValue<String>,
    #[serde(default)]
    pub senior_reviewing_clinician: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            safeguarding_concern: self.safeguarding_concern.apply(current.safeguarding_concern),
            safeguarding_type: self.safeguarding_type.apply(current.safeguarding_type),
            referral_made: self.referral_made.apply(current.referral_made),
            mental_capacity_assessment: self.mental_capacity_assessment.apply(current.mental_capacity_assessment),
            mental_health_act_status: self.mental_health_act_status.apply(current.mental_health_act_status),
            consent_for_treatment: self.consent_for_treatment.apply(current.consent_for_treatment),
            completed_by_name: self.completed_by_name.apply(current.completed_by_name),
            completed_by_role: self.completed_by_role.apply(current.completed_by_role),
            completed_by_gmc_number: self.completed_by_gmc_number.apply(current.completed_by_gmc_number),
            senior_reviewing_clinician: self.senior_reviewing_clinician.apply(current.senior_reviewing_clinician),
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
        .prefix("api/casualty-card-form/casualty_card_safeguarding_consents/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
