#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::patient_room_readiness_checklists::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub building_name_or_number: String,
    pub room_name_or_number: String,
    pub patient_cot_mattress_side_railings: bool,
    pub attendant_cot_mattress: bool,
    pub call_bell: bool,
    pub cardiac_table_iv_stand: bool,
    pub hot_kettle_glasses: bool,
    pub linen_patient_dress: bool,
    pub landline_numbers: bool,
    pub refrigerator_fan: bool,
    pub television_remote: bool,
    pub dustbin: bool,
    pub bath_towel_handtowels: bool,
    pub wc_dustbins: bool,
    pub washbasin_and_fittings: bool,
    pub bucket_and_mug: bool,
    pub geyser: bool,
    pub soap_dispenser: bool,
    pub toilet_kit: bool,
    pub window_glass_grooves: bool,
    pub sidewalls: bool,
    pub curtain_blind: bool,
    pub chair_sofa: bool,
    pub wall_seepage_water_leakage: bool,
    pub electricity_points_lights: bool,
    pub ceiling_tiles: bool,
    pub door_knobs_stopper: bool,
    pub inspector_name: String,
    pub inspector_email: String,
    #[validate(custom(function = "plausible_date"))]
    pub inspection_date: Option<Date>,
    pub inspection_time: Option<String>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patient_room_readiness_checklists (building_name_or_number, \
            room_name_or_number, patient_cot_mattress_side_railings, \
            attendant_cot_mattress, call_bell, cardiac_table_iv_stand, \
            hot_kettle_glasses, linen_patient_dress, landline_numbers, refrigerator_fan, \
            television_remote, dustbin, bath_towel_handtowels, wc_dustbins, \
            washbasin_and_fittings, bucket_and_mug, geyser, soap_dispenser, toilet_kit, \
            window_glass_grooves, sidewalls, curtain_blind, chair_sofa, \
            wall_seepage_water_leakage, electricity_points_lights, ceiling_tiles, \
            door_knobs_stopper, inspector_name, inspector_email, inspection_date, \
            inspection_time) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, \
            $28, $29, $30, $31) RETURNING *",
        )
        .bind(&self.building_name_or_number)
        .bind(&self.room_name_or_number)
        .bind(self.patient_cot_mattress_side_railings)
        .bind(self.attendant_cot_mattress)
        .bind(self.call_bell)
        .bind(self.cardiac_table_iv_stand)
        .bind(self.hot_kettle_glasses)
        .bind(self.linen_patient_dress)
        .bind(self.landline_numbers)
        .bind(self.refrigerator_fan)
        .bind(self.television_remote)
        .bind(self.dustbin)
        .bind(self.bath_towel_handtowels)
        .bind(self.wc_dustbins)
        .bind(self.washbasin_and_fittings)
        .bind(self.bucket_and_mug)
        .bind(self.geyser)
        .bind(self.soap_dispenser)
        .bind(self.toilet_kit)
        .bind(self.window_glass_grooves)
        .bind(self.sidewalls)
        .bind(self.curtain_blind)
        .bind(self.chair_sofa)
        .bind(self.wall_seepage_water_leakage)
        .bind(self.electricity_points_lights)
        .bind(self.ceiling_tiles)
        .bind(self.door_knobs_stopper)
        .bind(&self.inspector_name)
        .bind(&self.inspector_email)
        .bind(self.inspection_date)
        .bind(&self.inspection_time)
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
            "UPDATE patient_room_readiness_checklists SET building_name_or_number = $2, \
            room_name_or_number = $3, patient_cot_mattress_side_railings = $4, \
            attendant_cot_mattress = $5, call_bell = $6, cardiac_table_iv_stand = $7, \
            hot_kettle_glasses = $8, linen_patient_dress = $9, landline_numbers = $10, \
            refrigerator_fan = $11, television_remote = $12, dustbin = $13, \
            bath_towel_handtowels = $14, wc_dustbins = $15, washbasin_and_fittings = \
            $16, bucket_and_mug = $17, geyser = $18, soap_dispenser = $19, toilet_kit = \
            $20, window_glass_grooves = $21, sidewalls = $22, curtain_blind = $23, \
            chair_sofa = $24, wall_seepage_water_leakage = $25, \
            electricity_points_lights = $26, ceiling_tiles = $27, door_knobs_stopper = \
            $28, inspector_name = $29, inspector_email = $30, inspection_date = $31, \
            inspection_time = $32, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($33::timestamptz IS NULL OR updated_at = $33) RETURNING *",
        )
        .bind(id)
        .bind(&self.building_name_or_number)
        .bind(&self.room_name_or_number)
        .bind(self.patient_cot_mattress_side_railings)
        .bind(self.attendant_cot_mattress)
        .bind(self.call_bell)
        .bind(self.cardiac_table_iv_stand)
        .bind(self.hot_kettle_glasses)
        .bind(self.linen_patient_dress)
        .bind(self.landline_numbers)
        .bind(self.refrigerator_fan)
        .bind(self.television_remote)
        .bind(self.dustbin)
        .bind(self.bath_towel_handtowels)
        .bind(self.wc_dustbins)
        .bind(self.washbasin_and_fittings)
        .bind(self.bucket_and_mug)
        .bind(self.geyser)
        .bind(self.soap_dispenser)
        .bind(self.toilet_kit)
        .bind(self.window_glass_grooves)
        .bind(self.sidewalls)
        .bind(self.curtain_blind)
        .bind(self.chair_sofa)
        .bind(self.wall_seepage_water_leakage)
        .bind(self.electricity_points_lights)
        .bind(self.ceiling_tiles)
        .bind(self.door_knobs_stopper)
        .bind(&self.inspector_name)
        .bind(&self.inspector_email)
        .bind(self.inspection_date)
        .bind(&self.inspection_time)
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
    pub building_name_or_number: PatchValue<String>,
    #[serde(default)]
    pub room_name_or_number: PatchValue<String>,
    #[serde(default)]
    pub patient_cot_mattress_side_railings: PatchValue<bool>,
    #[serde(default)]
    pub attendant_cot_mattress: PatchValue<bool>,
    #[serde(default)]
    pub call_bell: PatchValue<bool>,
    #[serde(default)]
    pub cardiac_table_iv_stand: PatchValue<bool>,
    #[serde(default)]
    pub hot_kettle_glasses: PatchValue<bool>,
    #[serde(default)]
    pub linen_patient_dress: PatchValue<bool>,
    #[serde(default)]
    pub landline_numbers: PatchValue<bool>,
    #[serde(default)]
    pub refrigerator_fan: PatchValue<bool>,
    #[serde(default)]
    pub television_remote: PatchValue<bool>,
    #[serde(default)]
    pub dustbin: PatchValue<bool>,
    #[serde(default)]
    pub bath_towel_handtowels: PatchValue<bool>,
    #[serde(default)]
    pub wc_dustbins: PatchValue<bool>,
    #[serde(default)]
    pub washbasin_and_fittings: PatchValue<bool>,
    #[serde(default)]
    pub bucket_and_mug: PatchValue<bool>,
    #[serde(default)]
    pub geyser: PatchValue<bool>,
    #[serde(default)]
    pub soap_dispenser: PatchValue<bool>,
    #[serde(default)]
    pub toilet_kit: PatchValue<bool>,
    #[serde(default)]
    pub window_glass_grooves: PatchValue<bool>,
    #[serde(default)]
    pub sidewalls: PatchValue<bool>,
    #[serde(default)]
    pub curtain_blind: PatchValue<bool>,
    #[serde(default)]
    pub chair_sofa: PatchValue<bool>,
    #[serde(default)]
    pub wall_seepage_water_leakage: PatchValue<bool>,
    #[serde(default)]
    pub electricity_points_lights: PatchValue<bool>,
    #[serde(default)]
    pub ceiling_tiles: PatchValue<bool>,
    #[serde(default)]
    pub door_knobs_stopper: PatchValue<bool>,
    #[serde(default)]
    pub inspector_name: PatchValue<String>,
    #[serde(default)]
    pub inspector_email: PatchValue<String>,
    #[serde(default)]
    pub inspection_date: PatchNullable<Date>,
    #[serde(default)]
    pub inspection_time: PatchNullable<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            building_name_or_number: self.building_name_or_number.apply(current.building_name_or_number),
            room_name_or_number: self.room_name_or_number.apply(current.room_name_or_number),
            patient_cot_mattress_side_railings: self.patient_cot_mattress_side_railings.apply(current.patient_cot_mattress_side_railings),
            attendant_cot_mattress: self.attendant_cot_mattress.apply(current.attendant_cot_mattress),
            call_bell: self.call_bell.apply(current.call_bell),
            cardiac_table_iv_stand: self.cardiac_table_iv_stand.apply(current.cardiac_table_iv_stand),
            hot_kettle_glasses: self.hot_kettle_glasses.apply(current.hot_kettle_glasses),
            linen_patient_dress: self.linen_patient_dress.apply(current.linen_patient_dress),
            landline_numbers: self.landline_numbers.apply(current.landline_numbers),
            refrigerator_fan: self.refrigerator_fan.apply(current.refrigerator_fan),
            television_remote: self.television_remote.apply(current.television_remote),
            dustbin: self.dustbin.apply(current.dustbin),
            bath_towel_handtowels: self.bath_towel_handtowels.apply(current.bath_towel_handtowels),
            wc_dustbins: self.wc_dustbins.apply(current.wc_dustbins),
            washbasin_and_fittings: self.washbasin_and_fittings.apply(current.washbasin_and_fittings),
            bucket_and_mug: self.bucket_and_mug.apply(current.bucket_and_mug),
            geyser: self.geyser.apply(current.geyser),
            soap_dispenser: self.soap_dispenser.apply(current.soap_dispenser),
            toilet_kit: self.toilet_kit.apply(current.toilet_kit),
            window_glass_grooves: self.window_glass_grooves.apply(current.window_glass_grooves),
            sidewalls: self.sidewalls.apply(current.sidewalls),
            curtain_blind: self.curtain_blind.apply(current.curtain_blind),
            chair_sofa: self.chair_sofa.apply(current.chair_sofa),
            wall_seepage_water_leakage: self.wall_seepage_water_leakage.apply(current.wall_seepage_water_leakage),
            electricity_points_lights: self.electricity_points_lights.apply(current.electricity_points_lights),
            ceiling_tiles: self.ceiling_tiles.apply(current.ceiling_tiles),
            door_knobs_stopper: self.door_knobs_stopper.apply(current.door_knobs_stopper),
            inspector_name: self.inspector_name.apply(current.inspector_name),
            inspector_email: self.inspector_email.apply(current.inspector_email),
            inspection_date: self.inspection_date.apply(current.inspection_date),
            inspection_time: self.inspection_time.apply(current.inspection_time),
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
        .prefix("api/patient-room-readiness/patient_room_readiness_checklists/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
