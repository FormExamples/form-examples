#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::blood_cross_match_test_requests::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub status: String,
    pub site_name: String,
    pub setting: String,
    #[validate(custom(function = "plausible_date"))]
    pub referral_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub requested_by_date: Option<Date>,
    pub request_type: String,
    pub component: String,
    pub units_required: Option<i32>,
    pub primary_indication: String,
    pub clinical_details: String,
    pub patient_blood_group: String,
    pub known_antibodies: bool,
    pub antibody_detail: String,
    pub previous_transfusion: bool,
    pub previous_transfusion_reaction: bool,
    pub pregnant: bool,
    pub sample_collected: String,
    pub collection_datetime: Option<DateTimeWithTimeZone>,
    pub two_sample_rule_met: bool,
    pub required_by_datetime: Option<DateTimeWithTimeZone>,
    pub urgency: String,
    pub supervising_consultant: String,
    pub requester_contact: String,
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO blood_cross_match_test_requests (patient_id, clinician_id, \
            status, site_name, setting, referral_date, requested_by_date, request_type, \
            component, units_required, primary_indication, clinical_details, \
            patient_blood_group, known_antibodies, antibody_detail, \
            previous_transfusion, previous_transfusion_reaction, pregnant, \
            sample_collected, collection_datetime, two_sample_rule_met, \
            required_by_datetime, urgency, supervising_consultant, requester_contact, \
            notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, \
            $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.request_type)
        .bind(&self.component)
        .bind(self.units_required)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(&self.patient_blood_group)
        .bind(self.known_antibodies)
        .bind(&self.antibody_detail)
        .bind(self.previous_transfusion)
        .bind(self.previous_transfusion_reaction)
        .bind(self.pregnant)
        .bind(&self.sample_collected)
        .bind(self.collection_datetime)
        .bind(self.two_sample_rule_met)
        .bind(self.required_by_datetime)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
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
            "UPDATE blood_cross_match_test_requests SET patient_id = $2, clinician_id = \
            $3, status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, request_type = $9, component = $10, units_required = \
            $11, primary_indication = $12, clinical_details = $13, patient_blood_group = \
            $14, known_antibodies = $15, antibody_detail = $16, previous_transfusion = \
            $17, previous_transfusion_reaction = $18, pregnant = $19, sample_collected = \
            $20, collection_datetime = $21, two_sample_rule_met = $22, \
            required_by_datetime = $23, urgency = $24, supervising_consultant = $25, \
            requester_contact = $26, notes = $27, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($28::timestamptz IS NULL OR updated_at = $28) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.request_type)
        .bind(&self.component)
        .bind(self.units_required)
        .bind(&self.primary_indication)
        .bind(&self.clinical_details)
        .bind(&self.patient_blood_group)
        .bind(self.known_antibodies)
        .bind(&self.antibody_detail)
        .bind(self.previous_transfusion)
        .bind(self.previous_transfusion_reaction)
        .bind(self.pregnant)
        .bind(&self.sample_collected)
        .bind(self.collection_datetime)
        .bind(self.two_sample_rule_met)
        .bind(self.required_by_datetime)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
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
    pub clinician_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub site_name: PatchValue<String>,
    #[serde(default)]
    pub setting: PatchValue<String>,
    #[serde(default)]
    pub referral_date: PatchNullable<Date>,
    #[serde(default)]
    pub requested_by_date: PatchNullable<Date>,
    #[serde(default)]
    pub request_type: PatchValue<String>,
    #[serde(default)]
    pub component: PatchValue<String>,
    #[serde(default)]
    pub units_required: PatchNullable<i32>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_details: PatchValue<String>,
    #[serde(default)]
    pub patient_blood_group: PatchValue<String>,
    #[serde(default)]
    pub known_antibodies: PatchValue<bool>,
    #[serde(default)]
    pub antibody_detail: PatchValue<String>,
    #[serde(default)]
    pub previous_transfusion: PatchValue<bool>,
    #[serde(default)]
    pub previous_transfusion_reaction: PatchValue<bool>,
    #[serde(default)]
    pub pregnant: PatchValue<bool>,
    #[serde(default)]
    pub sample_collected: PatchValue<String>,
    #[serde(default)]
    pub collection_datetime: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub two_sample_rule_met: PatchValue<bool>,
    #[serde(default)]
    pub required_by_datetime: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub supervising_consultant: PatchValue<String>,
    #[serde(default)]
    pub requester_contact: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            site_name: self.site_name.apply(current.site_name),
            setting: self.setting.apply(current.setting),
            referral_date: self.referral_date.apply(current.referral_date),
            requested_by_date: self.requested_by_date.apply(current.requested_by_date),
            request_type: self.request_type.apply(current.request_type),
            component: self.component.apply(current.component),
            units_required: self.units_required.apply(current.units_required),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_details: self.clinical_details.apply(current.clinical_details),
            patient_blood_group: self.patient_blood_group.apply(current.patient_blood_group),
            known_antibodies: self.known_antibodies.apply(current.known_antibodies),
            antibody_detail: self.antibody_detail.apply(current.antibody_detail),
            previous_transfusion: self.previous_transfusion.apply(current.previous_transfusion),
            previous_transfusion_reaction: self.previous_transfusion_reaction.apply(current.previous_transfusion_reaction),
            pregnant: self.pregnant.apply(current.pregnant),
            sample_collected: self.sample_collected.apply(current.sample_collected),
            collection_datetime: self.collection_datetime.apply(current.collection_datetime),
            two_sample_rule_met: self.two_sample_rule_met.apply(current.two_sample_rule_met),
            required_by_datetime: self.required_by_datetime.apply(current.required_by_datetime),
            urgency: self.urgency.apply(current.urgency),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            requester_contact: self.requester_contact.apply(current.requester_contact),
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
        .prefix("api/blood-cross-match-test-request/blood_cross_match_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
