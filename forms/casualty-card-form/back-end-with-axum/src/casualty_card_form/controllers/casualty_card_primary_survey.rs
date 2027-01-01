#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::casualty_card_primary_surveys::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub airway_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub airway_adjuncts: String,
    #[validate(length(max = TEXT_MAX))]
    pub c_spine_immobilised: String,
    #[validate(length(max = TEXT_MAX))]
    pub breathing_effort: String,
    #[validate(length(max = TEXT_MAX))]
    pub chest_movement: String,
    #[validate(length(max = TEXT_MAX))]
    pub breath_sounds: String,
    #[validate(length(max = TEXT_MAX))]
    pub trachea_position: String,
    #[validate(length(max = TEXT_MAX))]
    pub pulse_character: String,
    #[validate(length(max = TEXT_MAX))]
    pub skin_colour: String,
    #[validate(length(max = TEXT_MAX))]
    pub skin_temperature: String,
    #[validate(length(max = TEXT_MAX))]
    pub capillary_refill: String,
    #[validate(length(max = TEXT_MAX))]
    pub haemorrhage: String,
    #[validate(length(max = TEXT_MAX))]
    pub iv_access: String,
    pub gcs_eye: Option<i32>,
    pub gcs_verbal: Option<i32>,
    pub gcs_motor: Option<i32>,
    pub gcs_total: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub pupils: String,
    #[validate(length(max = TEXT_MAX))]
    pub blood_glucose_disability: String,
    #[validate(length(max = TEXT_MAX))]
    pub limb_movements: String,
    #[validate(length(max = TEXT_MAX))]
    pub skin_examination: String,
    #[validate(length(max = TEXT_MAX))]
    pub injuries_identified: String,
    #[validate(length(max = TEXT_MAX))]
    pub log_roll_findings: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO casualty_card_primary_surveys (casualty_card_id, airway_status, \
            airway_adjuncts, c_spine_immobilised, breathing_effort, chest_movement, \
            breath_sounds, trachea_position, pulse_character, skin_colour, \
            skin_temperature, capillary_refill, haemorrhage, iv_access, gcs_eye, \
            gcs_verbal, gcs_motor, gcs_total, pupils, blood_glucose_disability, \
            limb_movements, skin_examination, injuries_identified, log_roll_findings) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, \
            $16, $17, $18, $19, $20, $21, $22, $23, $24) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(&self.airway_status)
        .bind(&self.airway_adjuncts)
        .bind(&self.c_spine_immobilised)
        .bind(&self.breathing_effort)
        .bind(&self.chest_movement)
        .bind(&self.breath_sounds)
        .bind(&self.trachea_position)
        .bind(&self.pulse_character)
        .bind(&self.skin_colour)
        .bind(&self.skin_temperature)
        .bind(&self.capillary_refill)
        .bind(&self.haemorrhage)
        .bind(&self.iv_access)
        .bind(self.gcs_eye)
        .bind(self.gcs_verbal)
        .bind(self.gcs_motor)
        .bind(self.gcs_total)
        .bind(&self.pupils)
        .bind(&self.blood_glucose_disability)
        .bind(&self.limb_movements)
        .bind(&self.skin_examination)
        .bind(&self.injuries_identified)
        .bind(&self.log_roll_findings)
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
            "UPDATE casualty_card_primary_surveys SET casualty_card_id = $2, \
            airway_status = $3, airway_adjuncts = $4, c_spine_immobilised = $5, \
            breathing_effort = $6, chest_movement = $7, breath_sounds = $8, \
            trachea_position = $9, pulse_character = $10, skin_colour = $11, \
            skin_temperature = $12, capillary_refill = $13, haemorrhage = $14, iv_access \
            = $15, gcs_eye = $16, gcs_verbal = $17, gcs_motor = $18, gcs_total = $19, \
            pupils = $20, blood_glucose_disability = $21, limb_movements = $22, \
            skin_examination = $23, injuries_identified = $24, log_roll_findings = $25, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($26::timestamptz IS NULL OR updated_at = $26) RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(&self.airway_status)
        .bind(&self.airway_adjuncts)
        .bind(&self.c_spine_immobilised)
        .bind(&self.breathing_effort)
        .bind(&self.chest_movement)
        .bind(&self.breath_sounds)
        .bind(&self.trachea_position)
        .bind(&self.pulse_character)
        .bind(&self.skin_colour)
        .bind(&self.skin_temperature)
        .bind(&self.capillary_refill)
        .bind(&self.haemorrhage)
        .bind(&self.iv_access)
        .bind(self.gcs_eye)
        .bind(self.gcs_verbal)
        .bind(self.gcs_motor)
        .bind(self.gcs_total)
        .bind(&self.pupils)
        .bind(&self.blood_glucose_disability)
        .bind(&self.limb_movements)
        .bind(&self.skin_examination)
        .bind(&self.injuries_identified)
        .bind(&self.log_roll_findings)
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
    pub airway_status: PatchValue<String>,
    #[serde(default)]
    pub airway_adjuncts: PatchValue<String>,
    #[serde(default)]
    pub c_spine_immobilised: PatchValue<String>,
    #[serde(default)]
    pub breathing_effort: PatchValue<String>,
    #[serde(default)]
    pub chest_movement: PatchValue<String>,
    #[serde(default)]
    pub breath_sounds: PatchValue<String>,
    #[serde(default)]
    pub trachea_position: PatchValue<String>,
    #[serde(default)]
    pub pulse_character: PatchValue<String>,
    #[serde(default)]
    pub skin_colour: PatchValue<String>,
    #[serde(default)]
    pub skin_temperature: PatchValue<String>,
    #[serde(default)]
    pub capillary_refill: PatchValue<String>,
    #[serde(default)]
    pub haemorrhage: PatchValue<String>,
    #[serde(default)]
    pub iv_access: PatchValue<String>,
    #[serde(default)]
    pub gcs_eye: PatchNullable<i32>,
    #[serde(default)]
    pub gcs_verbal: PatchNullable<i32>,
    #[serde(default)]
    pub gcs_motor: PatchNullable<i32>,
    #[serde(default)]
    pub gcs_total: PatchNullable<i32>,
    #[serde(default)]
    pub pupils: PatchValue<String>,
    #[serde(default)]
    pub blood_glucose_disability: PatchValue<String>,
    #[serde(default)]
    pub limb_movements: PatchValue<String>,
    #[serde(default)]
    pub skin_examination: PatchValue<String>,
    #[serde(default)]
    pub injuries_identified: PatchValue<String>,
    #[serde(default)]
    pub log_roll_findings: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            airway_status: self.airway_status.apply(current.airway_status),
            airway_adjuncts: self.airway_adjuncts.apply(current.airway_adjuncts),
            c_spine_immobilised: self.c_spine_immobilised.apply(current.c_spine_immobilised),
            breathing_effort: self.breathing_effort.apply(current.breathing_effort),
            chest_movement: self.chest_movement.apply(current.chest_movement),
            breath_sounds: self.breath_sounds.apply(current.breath_sounds),
            trachea_position: self.trachea_position.apply(current.trachea_position),
            pulse_character: self.pulse_character.apply(current.pulse_character),
            skin_colour: self.skin_colour.apply(current.skin_colour),
            skin_temperature: self.skin_temperature.apply(current.skin_temperature),
            capillary_refill: self.capillary_refill.apply(current.capillary_refill),
            haemorrhage: self.haemorrhage.apply(current.haemorrhage),
            iv_access: self.iv_access.apply(current.iv_access),
            gcs_eye: self.gcs_eye.apply(current.gcs_eye),
            gcs_verbal: self.gcs_verbal.apply(current.gcs_verbal),
            gcs_motor: self.gcs_motor.apply(current.gcs_motor),
            gcs_total: self.gcs_total.apply(current.gcs_total),
            pupils: self.pupils.apply(current.pupils),
            blood_glucose_disability: self.blood_glucose_disability.apply(current.blood_glucose_disability),
            limb_movements: self.limb_movements.apply(current.limb_movements),
            skin_examination: self.skin_examination.apply(current.skin_examination),
            injuries_identified: self.injuries_identified.apply(current.injuries_identified),
            log_roll_findings: self.log_roll_findings.apply(current.log_roll_findings),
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
        .prefix("api/casualty-card-form/casualty_card_primary_surveys/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
