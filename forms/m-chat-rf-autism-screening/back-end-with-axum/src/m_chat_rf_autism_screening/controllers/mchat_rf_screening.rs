#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::mchat_rf_screenings::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub q01_follows_point: String,
    pub q02_suspected_deaf: String,
    pub q03_pretend_play: String,
    pub q04_climbs_things: String,
    pub q05_unusual_finger_movements: String,
    pub q06_points_to_ask: String,
    pub q07_points_to_show: String,
    pub q08_interest_in_children: String,
    pub q09_shows_objects: String,
    pub q10_responds_to_name: String,
    pub q11_smiles_back: String,
    pub q12_upset_by_noise: String,
    pub q13_walks: String,
    pub q14_eye_contact: String,
    pub q15_copies_actions: String,
    pub q16_looks_where_you_look: String,
    pub q17_seeks_attention: String,
    pub q18_understands_instructions: String,
    pub q19_checks_face_when_new: String,
    pub q20_likes_movement: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO mchat_rf_screenings (status, patient_identifier, assessed_at, care_setting, q01_follows_point, q02_suspected_deaf, q03_pretend_play, q04_climbs_things, q05_unusual_finger_movements, q06_points_to_ask, q07_points_to_show, q08_interest_in_children, q09_shows_objects, q10_responds_to_name, q11_smiles_back, q12_upset_by_noise, q13_walks, q14_eye_contact, q15_copies_actions, q16_looks_where_you_look, q17_seeks_attention, q18_understands_instructions, q19_checks_face_when_new, q20_likes_movement, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.q01_follows_point)
        .bind(&self.q02_suspected_deaf)
        .bind(&self.q03_pretend_play)
        .bind(&self.q04_climbs_things)
        .bind(&self.q05_unusual_finger_movements)
        .bind(&self.q06_points_to_ask)
        .bind(&self.q07_points_to_show)
        .bind(&self.q08_interest_in_children)
        .bind(&self.q09_shows_objects)
        .bind(&self.q10_responds_to_name)
        .bind(&self.q11_smiles_back)
        .bind(&self.q12_upset_by_noise)
        .bind(&self.q13_walks)
        .bind(&self.q14_eye_contact)
        .bind(&self.q15_copies_actions)
        .bind(&self.q16_looks_where_you_look)
        .bind(&self.q17_seeks_attention)
        .bind(&self.q18_understands_instructions)
        .bind(&self.q19_checks_face_when_new)
        .bind(&self.q20_likes_movement)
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
            "UPDATE mchat_rf_screenings SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, q01_follows_point = $6, q02_suspected_deaf = $7, q03_pretend_play = $8, q04_climbs_things = $9, q05_unusual_finger_movements = $10, q06_points_to_ask = $11, q07_points_to_show = $12, q08_interest_in_children = $13, q09_shows_objects = $14, q10_responds_to_name = $15, q11_smiles_back = $16, q12_upset_by_noise = $17, q13_walks = $18, q14_eye_contact = $19, q15_copies_actions = $20, q16_looks_where_you_look = $21, q17_seeks_attention = $22, q18_understands_instructions = $23, q19_checks_face_when_new = $24, q20_likes_movement = $25, clinical_notes = $26, patient_id = $27, clinician_id = $28, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($29::timestamptz IS NULL OR updated_at = $29) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.q01_follows_point)
        .bind(&self.q02_suspected_deaf)
        .bind(&self.q03_pretend_play)
        .bind(&self.q04_climbs_things)
        .bind(&self.q05_unusual_finger_movements)
        .bind(&self.q06_points_to_ask)
        .bind(&self.q07_points_to_show)
        .bind(&self.q08_interest_in_children)
        .bind(&self.q09_shows_objects)
        .bind(&self.q10_responds_to_name)
        .bind(&self.q11_smiles_back)
        .bind(&self.q12_upset_by_noise)
        .bind(&self.q13_walks)
        .bind(&self.q14_eye_contact)
        .bind(&self.q15_copies_actions)
        .bind(&self.q16_looks_where_you_look)
        .bind(&self.q17_seeks_attention)
        .bind(&self.q18_understands_instructions)
        .bind(&self.q19_checks_face_when_new)
        .bind(&self.q20_likes_movement)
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
    pub q01_follows_point: PatchValue<String>,
    #[serde(default)]
    pub q02_suspected_deaf: PatchValue<String>,
    #[serde(default)]
    pub q03_pretend_play: PatchValue<String>,
    #[serde(default)]
    pub q04_climbs_things: PatchValue<String>,
    #[serde(default)]
    pub q05_unusual_finger_movements: PatchValue<String>,
    #[serde(default)]
    pub q06_points_to_ask: PatchValue<String>,
    #[serde(default)]
    pub q07_points_to_show: PatchValue<String>,
    #[serde(default)]
    pub q08_interest_in_children: PatchValue<String>,
    #[serde(default)]
    pub q09_shows_objects: PatchValue<String>,
    #[serde(default)]
    pub q10_responds_to_name: PatchValue<String>,
    #[serde(default)]
    pub q11_smiles_back: PatchValue<String>,
    #[serde(default)]
    pub q12_upset_by_noise: PatchValue<String>,
    #[serde(default)]
    pub q13_walks: PatchValue<String>,
    #[serde(default)]
    pub q14_eye_contact: PatchValue<String>,
    #[serde(default)]
    pub q15_copies_actions: PatchValue<String>,
    #[serde(default)]
    pub q16_looks_where_you_look: PatchValue<String>,
    #[serde(default)]
    pub q17_seeks_attention: PatchValue<String>,
    #[serde(default)]
    pub q18_understands_instructions: PatchValue<String>,
    #[serde(default)]
    pub q19_checks_face_when_new: PatchValue<String>,
    #[serde(default)]
    pub q20_likes_movement: PatchValue<String>,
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
            q01_follows_point: self.q01_follows_point.apply(current.q01_follows_point),
            q02_suspected_deaf: self.q02_suspected_deaf.apply(current.q02_suspected_deaf),
            q03_pretend_play: self.q03_pretend_play.apply(current.q03_pretend_play),
            q04_climbs_things: self.q04_climbs_things.apply(current.q04_climbs_things),
            q05_unusual_finger_movements: self.q05_unusual_finger_movements.apply(current.q05_unusual_finger_movements),
            q06_points_to_ask: self.q06_points_to_ask.apply(current.q06_points_to_ask),
            q07_points_to_show: self.q07_points_to_show.apply(current.q07_points_to_show),
            q08_interest_in_children: self.q08_interest_in_children.apply(current.q08_interest_in_children),
            q09_shows_objects: self.q09_shows_objects.apply(current.q09_shows_objects),
            q10_responds_to_name: self.q10_responds_to_name.apply(current.q10_responds_to_name),
            q11_smiles_back: self.q11_smiles_back.apply(current.q11_smiles_back),
            q12_upset_by_noise: self.q12_upset_by_noise.apply(current.q12_upset_by_noise),
            q13_walks: self.q13_walks.apply(current.q13_walks),
            q14_eye_contact: self.q14_eye_contact.apply(current.q14_eye_contact),
            q15_copies_actions: self.q15_copies_actions.apply(current.q15_copies_actions),
            q16_looks_where_you_look: self.q16_looks_where_you_look.apply(current.q16_looks_where_you_look),
            q17_seeks_attention: self.q17_seeks_attention.apply(current.q17_seeks_attention),
            q18_understands_instructions: self.q18_understands_instructions.apply(current.q18_understands_instructions),
            q19_checks_face_when_new: self.q19_checks_face_when_new.apply(current.q19_checks_face_when_new),
            q20_likes_movement: self.q20_likes_movement.apply(current.q20_likes_movement),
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
        .prefix("api/m-chat-rf-autism-screening/mchat_rf_screenings/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
