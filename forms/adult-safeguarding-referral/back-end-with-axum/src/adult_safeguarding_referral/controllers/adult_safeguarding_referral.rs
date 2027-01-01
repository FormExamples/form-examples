#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::adult_safeguarding_referrals::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub has_care_needs: String,
    pub experiencing_abuse_or_neglect: String,
    pub unable_to_protect_self: String,
    pub abuse_type: String,
    pub immediate_danger: String,
    pub suspected_crime: String,
    pub others_at_risk: String,
    pub coercion_or_duress: String,
    pub adult_consent_given: String,
    #[validate(length(max = TEXT_MAX))]
    pub desired_outcome: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO adult_safeguarding_referrals (status, patient_identifier, assessed_at, care_setting, has_care_needs, experiencing_abuse_or_neglect, unable_to_protect_self, abuse_type, immediate_danger, suspected_crime, others_at_risk, coercion_or_duress, adult_consent_given, desired_outcome, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.has_care_needs)
        .bind(&self.experiencing_abuse_or_neglect)
        .bind(&self.unable_to_protect_self)
        .bind(&self.abuse_type)
        .bind(&self.immediate_danger)
        .bind(&self.suspected_crime)
        .bind(&self.others_at_risk)
        .bind(&self.coercion_or_duress)
        .bind(&self.adult_consent_given)
        .bind(&self.desired_outcome)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .fetch_one(db)
        .await
    }

    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE adult_safeguarding_referrals SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, has_care_needs = $6, experiencing_abuse_or_neglect = $7, unable_to_protect_self = $8, abuse_type = $9, immediate_danger = $10, suspected_crime = $11, others_at_risk = $12, coercion_or_duress = $13, adult_consent_given = $14, desired_outcome = $15, clinical_notes = $16, patient_id = $17, clinician_id = $18, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.has_care_needs)
        .bind(&self.experiencing_abuse_or_neglect)
        .bind(&self.unable_to_protect_self)
        .bind(&self.abuse_type)
        .bind(&self.immediate_danger)
        .bind(&self.suspected_crime)
        .bind(&self.others_at_risk)
        .bind(&self.coercion_or_duress)
        .bind(&self.adult_consent_given)
        .bind(&self.desired_outcome)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub has_care_needs: PatchValue<String>,
    #[serde(default)]
    pub experiencing_abuse_or_neglect: PatchValue<String>,
    #[serde(default)]
    pub unable_to_protect_self: PatchValue<String>,
    #[serde(default)]
    pub abuse_type: PatchValue<String>,
    #[serde(default)]
    pub immediate_danger: PatchValue<String>,
    #[serde(default)]
    pub suspected_crime: PatchValue<String>,
    #[serde(default)]
    pub others_at_risk: PatchValue<String>,
    #[serde(default)]
    pub coercion_or_duress: PatchValue<String>,
    #[serde(default)]
    pub adult_consent_given: PatchValue<String>,
    #[serde(default)]
    pub desired_outcome: PatchValue<String>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            has_care_needs: self.has_care_needs.apply(current.has_care_needs),
            experiencing_abuse_or_neglect: self.experiencing_abuse_or_neglect.apply(current.experiencing_abuse_or_neglect),
            unable_to_protect_self: self.unable_to_protect_self.apply(current.unable_to_protect_self),
            abuse_type: self.abuse_type.apply(current.abuse_type),
            immediate_danger: self.immediate_danger.apply(current.immediate_danger),
            suspected_crime: self.suspected_crime.apply(current.suspected_crime),
            others_at_risk: self.others_at_risk.apply(current.others_at_risk),
            coercion_or_duress: self.coercion_or_duress.apply(current.coercion_or_duress),
            adult_consent_given: self.adult_consent_given.apply(current.adult_consent_given),
            desired_outcome: self.desired_outcome.apply(current.desired_outcome),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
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
        .prefix("api/adult-safeguarding-referral/adult_safeguarding_referrals/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
