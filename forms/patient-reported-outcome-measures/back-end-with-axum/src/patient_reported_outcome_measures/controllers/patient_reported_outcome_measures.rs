//! Patient reported outcome measures module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::patient_reported_outcome_measures::Model;
use crate::support::validation::{plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Subject ID.
    pub subject_id: String,
    /// Visit.
    pub visit: String,
    /// Assessment date.
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Option<Date>,
    /// General health.
    pub general_health: Option<i32>,
    /// Health change vs year ago.
    pub health_change_vs_year_ago: Option<i32>,
    /// Vigorous activities.
    pub vigorous_activities: Option<i32>,
    /// Moderate activities.
    pub moderate_activities: Option<i32>,
    /// Lifting carrying groceries.
    pub lifting_carrying_groceries: Option<i32>,
    /// Climbing several flights.
    pub climbing_several_flights: Option<i32>,
    /// Climbing one flight.
    pub climbing_one_flight: Option<i32>,
    /// Bending kneeling stooping.
    pub bending_kneeling_stooping: Option<i32>,
    /// Walking more than mile.
    pub walking_more_than_mile: Option<i32>,
    /// Walking several hundred yards.
    pub walking_several_hundred_yards: Option<i32>,
    /// Walking one hundred yards.
    pub walking_one_hundred_yards: Option<i32>,
    /// Bathing dressing.
    pub bathing_dressing: Option<i32>,
    /// Cut down time physical.
    pub cut_down_time_physical: Option<i32>,
    /// Accomplished less physical.
    pub accomplished_less_physical: Option<i32>,
    /// Limited in kind physical.
    pub limited_in_kind_physical: Option<i32>,
    /// Difficulty performing physical.
    pub difficulty_performing_physical: Option<i32>,
    /// Cut down time emotional.
    pub cut_down_time_emotional: Option<i32>,
    /// Accomplished less emotional.
    pub accomplished_less_emotional: Option<i32>,
    /// Less careful than usual.
    pub less_careful_than_usual: Option<i32>,
    /// Social activities interference.
    pub social_activities_interference: Option<i32>,
    /// Bodily pain.
    pub bodily_pain: Option<i32>,
    /// Pain interference with work.
    pub pain_interference_with_work: Option<i32>,
    /// Felt full of life.
    pub felt_full_of_life: Option<i32>,
    /// Very nervous.
    pub very_nervous: Option<i32>,
    /// So down in dumps.
    pub so_down_in_dumps: Option<i32>,
    /// Felt calm peaceful.
    pub felt_calm_peaceful: Option<i32>,
    /// Lot of energy.
    pub lot_of_energy: Option<i32>,
    /// Downhearted depressed.
    pub downhearted_depressed: Option<i32>,
    /// Felt worn out.
    pub felt_worn_out: Option<i32>,
    /// Been happy.
    pub been_happy: Option<i32>,
    /// Felt tired.
    pub felt_tired: Option<i32>,
    /// Social activities interference time.
    pub social_activities_interference_time: Option<i32>,
    /// Get sick easier.
    pub get_sick_easier: Option<i32>,
    /// As healthy as anybody.
    pub as_healthy_as_anybody: Option<i32>,
    /// Expect health worse.
    pub expect_health_worse: Option<i32>,
    /// Health excellent.
    pub health_excellent: Option<i32>,
    /// Ndi pain intensity.
    pub ndi_pain_intensity: Option<i32>,
    /// Ndi personal care.
    pub ndi_personal_care: Option<i32>,
    /// Ndi lifting.
    pub ndi_lifting: Option<i32>,
    /// Ndi reading.
    pub ndi_reading: Option<i32>,
    /// Ndi headache.
    pub ndi_headache: Option<i32>,
    /// Ndi concentration.
    pub ndi_concentration: Option<i32>,
    /// Ndi work.
    pub ndi_work: Option<i32>,
    /// Ndi driving.
    pub ndi_driving: Option<i32>,
    /// Ndi sleeping.
    pub ndi_sleeping: Option<i32>,
    /// Ndi recreation.
    pub ndi_recreation: Option<i32>,
    /// Mjoa motor arms.
    pub mjoa_motor_arms: Option<i32>,
    /// Mjoa motor legs.
    pub mjoa_motor_legs: Option<i32>,
    /// Mjoa sensation arms.
    pub mjoa_sensation_arms: Option<i32>,
    /// Mjoa sensation legs.
    pub mjoa_sensation_legs: Option<i32>,
    /// Mjoa sensation trunk.
    pub mjoa_sensation_trunk: Option<i32>,
    /// Mjoa bladder function.
    pub mjoa_bladder_function: Option<i32>,
    /// Eq5d mobility.
    pub eq5d_mobility: Option<i32>,
    /// Eq5d self care.
    pub eq5d_self_care: Option<i32>,
    /// Eq5d usual activities.
    pub eq5d_usual_activities: Option<i32>,
    /// Eq5d pain discomfort.
    pub eq5d_pain_discomfort: Option<i32>,
    /// Eq5d anxiety depression.
    pub eq5d_anxiety_depression: Option<i32>,
    /// Eq5d vas score.
    pub eq5d_vas_score: Option<f64>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patient_reported_outcome_measures (subject_id, visit, \
            assessment_date, general_health, health_change_vs_year_ago, \
            vigorous_activities, moderate_activities, lifting_carrying_groceries, \
            climbing_several_flights, climbing_one_flight, bending_kneeling_stooping, \
            walking_more_than_mile, walking_several_hundred_yards, \
            walking_one_hundred_yards, bathing_dressing, cut_down_time_physical, \
            accomplished_less_physical, limited_in_kind_physical, \
            difficulty_performing_physical, cut_down_time_emotional, \
            accomplished_less_emotional, less_careful_than_usual, \
            social_activities_interference, bodily_pain, pain_interference_with_work, \
            felt_full_of_life, very_nervous, so_down_in_dumps, felt_calm_peaceful, \
            lot_of_energy, downhearted_depressed, felt_worn_out, been_happy, felt_tired, \
            social_activities_interference_time, get_sick_easier, as_healthy_as_anybody, \
            expect_health_worse, health_excellent, ndi_pain_intensity, \
            ndi_personal_care, ndi_lifting, ndi_reading, ndi_headache, \
            ndi_concentration, ndi_work, ndi_driving, ndi_sleeping, ndi_recreation, \
            mjoa_motor_arms, mjoa_motor_legs, mjoa_sensation_arms, mjoa_sensation_legs, \
            mjoa_sensation_trunk, mjoa_bladder_function, eq5d_mobility, eq5d_self_care, \
            eq5d_usual_activities, eq5d_pain_discomfort, eq5d_anxiety_depression, \
            eq5d_vas_score) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, \
            $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, \
            $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, \
            $58, $59, $60, $61) RETURNING *",
        )
        .bind(&self.subject_id)
        .bind(&self.visit)
        .bind(self.assessment_date)
        .bind(self.general_health)
        .bind(self.health_change_vs_year_ago)
        .bind(self.vigorous_activities)
        .bind(self.moderate_activities)
        .bind(self.lifting_carrying_groceries)
        .bind(self.climbing_several_flights)
        .bind(self.climbing_one_flight)
        .bind(self.bending_kneeling_stooping)
        .bind(self.walking_more_than_mile)
        .bind(self.walking_several_hundred_yards)
        .bind(self.walking_one_hundred_yards)
        .bind(self.bathing_dressing)
        .bind(self.cut_down_time_physical)
        .bind(self.accomplished_less_physical)
        .bind(self.limited_in_kind_physical)
        .bind(self.difficulty_performing_physical)
        .bind(self.cut_down_time_emotional)
        .bind(self.accomplished_less_emotional)
        .bind(self.less_careful_than_usual)
        .bind(self.social_activities_interference)
        .bind(self.bodily_pain)
        .bind(self.pain_interference_with_work)
        .bind(self.felt_full_of_life)
        .bind(self.very_nervous)
        .bind(self.so_down_in_dumps)
        .bind(self.felt_calm_peaceful)
        .bind(self.lot_of_energy)
        .bind(self.downhearted_depressed)
        .bind(self.felt_worn_out)
        .bind(self.been_happy)
        .bind(self.felt_tired)
        .bind(self.social_activities_interference_time)
        .bind(self.get_sick_easier)
        .bind(self.as_healthy_as_anybody)
        .bind(self.expect_health_worse)
        .bind(self.health_excellent)
        .bind(self.ndi_pain_intensity)
        .bind(self.ndi_personal_care)
        .bind(self.ndi_lifting)
        .bind(self.ndi_reading)
        .bind(self.ndi_headache)
        .bind(self.ndi_concentration)
        .bind(self.ndi_work)
        .bind(self.ndi_driving)
        .bind(self.ndi_sleeping)
        .bind(self.ndi_recreation)
        .bind(self.mjoa_motor_arms)
        .bind(self.mjoa_motor_legs)
        .bind(self.mjoa_sensation_arms)
        .bind(self.mjoa_sensation_legs)
        .bind(self.mjoa_sensation_trunk)
        .bind(self.mjoa_bladder_function)
        .bind(self.eq5d_mobility)
        .bind(self.eq5d_self_care)
        .bind(self.eq5d_usual_activities)
        .bind(self.eq5d_pain_discomfort)
        .bind(self.eq5d_anxiety_depression)
        .bind(self.eq5d_vas_score)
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
            "UPDATE patient_reported_outcome_measures SET subject_id = $2, visit = $3, \
            assessment_date = $4, general_health = $5, health_change_vs_year_ago = $6, \
            vigorous_activities = $7, moderate_activities = $8, \
            lifting_carrying_groceries = $9, climbing_several_flights = $10, \
            climbing_one_flight = $11, bending_kneeling_stooping = $12, \
            walking_more_than_mile = $13, walking_several_hundred_yards = $14, \
            walking_one_hundred_yards = $15, bathing_dressing = $16, \
            cut_down_time_physical = $17, accomplished_less_physical = $18, \
            limited_in_kind_physical = $19, difficulty_performing_physical = $20, \
            cut_down_time_emotional = $21, accomplished_less_emotional = $22, \
            less_careful_than_usual = $23, social_activities_interference = $24, \
            bodily_pain = $25, pain_interference_with_work = $26, felt_full_of_life = \
            $27, very_nervous = $28, so_down_in_dumps = $29, felt_calm_peaceful = $30, \
            lot_of_energy = $31, downhearted_depressed = $32, felt_worn_out = $33, \
            been_happy = $34, felt_tired = $35, social_activities_interference_time = \
            $36, get_sick_easier = $37, as_healthy_as_anybody = $38, expect_health_worse \
            = $39, health_excellent = $40, ndi_pain_intensity = $41, ndi_personal_care = \
            $42, ndi_lifting = $43, ndi_reading = $44, ndi_headache = $45, \
            ndi_concentration = $46, ndi_work = $47, ndi_driving = $48, ndi_sleeping = \
            $49, ndi_recreation = $50, mjoa_motor_arms = $51, mjoa_motor_legs = $52, \
            mjoa_sensation_arms = $53, mjoa_sensation_legs = $54, mjoa_sensation_trunk = \
            $55, mjoa_bladder_function = $56, eq5d_mobility = $57, eq5d_self_care = $58, \
            eq5d_usual_activities = $59, eq5d_pain_discomfort = $60, \
            eq5d_anxiety_depression = $61, eq5d_vas_score = $62, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($63::timestamptz IS NULL OR updated_at = $63) RETURNING *",
        )
        .bind(id)
        .bind(&self.subject_id)
        .bind(&self.visit)
        .bind(self.assessment_date)
        .bind(self.general_health)
        .bind(self.health_change_vs_year_ago)
        .bind(self.vigorous_activities)
        .bind(self.moderate_activities)
        .bind(self.lifting_carrying_groceries)
        .bind(self.climbing_several_flights)
        .bind(self.climbing_one_flight)
        .bind(self.bending_kneeling_stooping)
        .bind(self.walking_more_than_mile)
        .bind(self.walking_several_hundred_yards)
        .bind(self.walking_one_hundred_yards)
        .bind(self.bathing_dressing)
        .bind(self.cut_down_time_physical)
        .bind(self.accomplished_less_physical)
        .bind(self.limited_in_kind_physical)
        .bind(self.difficulty_performing_physical)
        .bind(self.cut_down_time_emotional)
        .bind(self.accomplished_less_emotional)
        .bind(self.less_careful_than_usual)
        .bind(self.social_activities_interference)
        .bind(self.bodily_pain)
        .bind(self.pain_interference_with_work)
        .bind(self.felt_full_of_life)
        .bind(self.very_nervous)
        .bind(self.so_down_in_dumps)
        .bind(self.felt_calm_peaceful)
        .bind(self.lot_of_energy)
        .bind(self.downhearted_depressed)
        .bind(self.felt_worn_out)
        .bind(self.been_happy)
        .bind(self.felt_tired)
        .bind(self.social_activities_interference_time)
        .bind(self.get_sick_easier)
        .bind(self.as_healthy_as_anybody)
        .bind(self.expect_health_worse)
        .bind(self.health_excellent)
        .bind(self.ndi_pain_intensity)
        .bind(self.ndi_personal_care)
        .bind(self.ndi_lifting)
        .bind(self.ndi_reading)
        .bind(self.ndi_headache)
        .bind(self.ndi_concentration)
        .bind(self.ndi_work)
        .bind(self.ndi_driving)
        .bind(self.ndi_sleeping)
        .bind(self.ndi_recreation)
        .bind(self.mjoa_motor_arms)
        .bind(self.mjoa_motor_legs)
        .bind(self.mjoa_sensation_arms)
        .bind(self.mjoa_sensation_legs)
        .bind(self.mjoa_sensation_trunk)
        .bind(self.mjoa_bladder_function)
        .bind(self.eq5d_mobility)
        .bind(self.eq5d_self_care)
        .bind(self.eq5d_usual_activities)
        .bind(self.eq5d_pain_discomfort)
        .bind(self.eq5d_anxiety_depression)
        .bind(self.eq5d_vas_score)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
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
    pub subject_id: PatchValue<String>,
    #[serde(default)]
    pub visit: PatchValue<String>,
    #[serde(default)]
    pub assessment_date: PatchNullable<Date>,
    #[serde(default)]
    pub general_health: PatchNullable<i32>,
    #[serde(default)]
    pub health_change_vs_year_ago: PatchNullable<i32>,
    #[serde(default)]
    pub vigorous_activities: PatchNullable<i32>,
    #[serde(default)]
    pub moderate_activities: PatchNullable<i32>,
    #[serde(default)]
    pub lifting_carrying_groceries: PatchNullable<i32>,
    #[serde(default)]
    pub climbing_several_flights: PatchNullable<i32>,
    #[serde(default)]
    pub climbing_one_flight: PatchNullable<i32>,
    #[serde(default)]
    pub bending_kneeling_stooping: PatchNullable<i32>,
    #[serde(default)]
    pub walking_more_than_mile: PatchNullable<i32>,
    #[serde(default)]
    pub walking_several_hundred_yards: PatchNullable<i32>,
    #[serde(default)]
    pub walking_one_hundred_yards: PatchNullable<i32>,
    #[serde(default)]
    pub bathing_dressing: PatchNullable<i32>,
    #[serde(default)]
    pub cut_down_time_physical: PatchNullable<i32>,
    #[serde(default)]
    pub accomplished_less_physical: PatchNullable<i32>,
    #[serde(default)]
    pub limited_in_kind_physical: PatchNullable<i32>,
    #[serde(default)]
    pub difficulty_performing_physical: PatchNullable<i32>,
    #[serde(default)]
    pub cut_down_time_emotional: PatchNullable<i32>,
    #[serde(default)]
    pub accomplished_less_emotional: PatchNullable<i32>,
    #[serde(default)]
    pub less_careful_than_usual: PatchNullable<i32>,
    #[serde(default)]
    pub social_activities_interference: PatchNullable<i32>,
    #[serde(default)]
    pub bodily_pain: PatchNullable<i32>,
    #[serde(default)]
    pub pain_interference_with_work: PatchNullable<i32>,
    #[serde(default)]
    pub felt_full_of_life: PatchNullable<i32>,
    #[serde(default)]
    pub very_nervous: PatchNullable<i32>,
    #[serde(default)]
    pub so_down_in_dumps: PatchNullable<i32>,
    #[serde(default)]
    pub felt_calm_peaceful: PatchNullable<i32>,
    #[serde(default)]
    pub lot_of_energy: PatchNullable<i32>,
    #[serde(default)]
    pub downhearted_depressed: PatchNullable<i32>,
    #[serde(default)]
    pub felt_worn_out: PatchNullable<i32>,
    #[serde(default)]
    pub been_happy: PatchNullable<i32>,
    #[serde(default)]
    pub felt_tired: PatchNullable<i32>,
    #[serde(default)]
    pub social_activities_interference_time: PatchNullable<i32>,
    #[serde(default)]
    pub get_sick_easier: PatchNullable<i32>,
    #[serde(default)]
    pub as_healthy_as_anybody: PatchNullable<i32>,
    #[serde(default)]
    pub expect_health_worse: PatchNullable<i32>,
    #[serde(default)]
    pub health_excellent: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_pain_intensity: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_personal_care: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_lifting: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_reading: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_headache: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_concentration: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_work: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_driving: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_sleeping: PatchNullable<i32>,
    #[serde(default)]
    pub ndi_recreation: PatchNullable<i32>,
    #[serde(default)]
    pub mjoa_motor_arms: PatchNullable<i32>,
    #[serde(default)]
    pub mjoa_motor_legs: PatchNullable<i32>,
    #[serde(default)]
    pub mjoa_sensation_arms: PatchNullable<i32>,
    #[serde(default)]
    pub mjoa_sensation_legs: PatchNullable<i32>,
    #[serde(default)]
    pub mjoa_sensation_trunk: PatchNullable<i32>,
    #[serde(default)]
    pub mjoa_bladder_function: PatchNullable<i32>,
    #[serde(default)]
    pub eq5d_mobility: PatchNullable<i32>,
    #[serde(default)]
    pub eq5d_self_care: PatchNullable<i32>,
    #[serde(default)]
    pub eq5d_usual_activities: PatchNullable<i32>,
    #[serde(default)]
    pub eq5d_pain_discomfort: PatchNullable<i32>,
    #[serde(default)]
    pub eq5d_anxiety_depression: PatchNullable<i32>,
    #[serde(default)]
    pub eq5d_vas_score: PatchNullable<f64>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            subject_id: self.subject_id.apply(current.subject_id),
            visit: self.visit.apply(current.visit),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            general_health: self.general_health.apply(current.general_health),
            health_change_vs_year_ago: self.health_change_vs_year_ago.apply(current.health_change_vs_year_ago),
            vigorous_activities: self.vigorous_activities.apply(current.vigorous_activities),
            moderate_activities: self.moderate_activities.apply(current.moderate_activities),
            lifting_carrying_groceries: self.lifting_carrying_groceries.apply(current.lifting_carrying_groceries),
            climbing_several_flights: self.climbing_several_flights.apply(current.climbing_several_flights),
            climbing_one_flight: self.climbing_one_flight.apply(current.climbing_one_flight),
            bending_kneeling_stooping: self.bending_kneeling_stooping.apply(current.bending_kneeling_stooping),
            walking_more_than_mile: self.walking_more_than_mile.apply(current.walking_more_than_mile),
            walking_several_hundred_yards: self.walking_several_hundred_yards.apply(current.walking_several_hundred_yards),
            walking_one_hundred_yards: self.walking_one_hundred_yards.apply(current.walking_one_hundred_yards),
            bathing_dressing: self.bathing_dressing.apply(current.bathing_dressing),
            cut_down_time_physical: self.cut_down_time_physical.apply(current.cut_down_time_physical),
            accomplished_less_physical: self.accomplished_less_physical.apply(current.accomplished_less_physical),
            limited_in_kind_physical: self.limited_in_kind_physical.apply(current.limited_in_kind_physical),
            difficulty_performing_physical: self.difficulty_performing_physical.apply(current.difficulty_performing_physical),
            cut_down_time_emotional: self.cut_down_time_emotional.apply(current.cut_down_time_emotional),
            accomplished_less_emotional: self.accomplished_less_emotional.apply(current.accomplished_less_emotional),
            less_careful_than_usual: self.less_careful_than_usual.apply(current.less_careful_than_usual),
            social_activities_interference: self.social_activities_interference.apply(current.social_activities_interference),
            bodily_pain: self.bodily_pain.apply(current.bodily_pain),
            pain_interference_with_work: self.pain_interference_with_work.apply(current.pain_interference_with_work),
            felt_full_of_life: self.felt_full_of_life.apply(current.felt_full_of_life),
            very_nervous: self.very_nervous.apply(current.very_nervous),
            so_down_in_dumps: self.so_down_in_dumps.apply(current.so_down_in_dumps),
            felt_calm_peaceful: self.felt_calm_peaceful.apply(current.felt_calm_peaceful),
            lot_of_energy: self.lot_of_energy.apply(current.lot_of_energy),
            downhearted_depressed: self.downhearted_depressed.apply(current.downhearted_depressed),
            felt_worn_out: self.felt_worn_out.apply(current.felt_worn_out),
            been_happy: self.been_happy.apply(current.been_happy),
            felt_tired: self.felt_tired.apply(current.felt_tired),
            social_activities_interference_time: self.social_activities_interference_time.apply(current.social_activities_interference_time),
            get_sick_easier: self.get_sick_easier.apply(current.get_sick_easier),
            as_healthy_as_anybody: self.as_healthy_as_anybody.apply(current.as_healthy_as_anybody),
            expect_health_worse: self.expect_health_worse.apply(current.expect_health_worse),
            health_excellent: self.health_excellent.apply(current.health_excellent),
            ndi_pain_intensity: self.ndi_pain_intensity.apply(current.ndi_pain_intensity),
            ndi_personal_care: self.ndi_personal_care.apply(current.ndi_personal_care),
            ndi_lifting: self.ndi_lifting.apply(current.ndi_lifting),
            ndi_reading: self.ndi_reading.apply(current.ndi_reading),
            ndi_headache: self.ndi_headache.apply(current.ndi_headache),
            ndi_concentration: self.ndi_concentration.apply(current.ndi_concentration),
            ndi_work: self.ndi_work.apply(current.ndi_work),
            ndi_driving: self.ndi_driving.apply(current.ndi_driving),
            ndi_sleeping: self.ndi_sleeping.apply(current.ndi_sleeping),
            ndi_recreation: self.ndi_recreation.apply(current.ndi_recreation),
            mjoa_motor_arms: self.mjoa_motor_arms.apply(current.mjoa_motor_arms),
            mjoa_motor_legs: self.mjoa_motor_legs.apply(current.mjoa_motor_legs),
            mjoa_sensation_arms: self.mjoa_sensation_arms.apply(current.mjoa_sensation_arms),
            mjoa_sensation_legs: self.mjoa_sensation_legs.apply(current.mjoa_sensation_legs),
            mjoa_sensation_trunk: self.mjoa_sensation_trunk.apply(current.mjoa_sensation_trunk),
            mjoa_bladder_function: self.mjoa_bladder_function.apply(current.mjoa_bladder_function),
            eq5d_mobility: self.eq5d_mobility.apply(current.eq5d_mobility),
            eq5d_self_care: self.eq5d_self_care.apply(current.eq5d_self_care),
            eq5d_usual_activities: self.eq5d_usual_activities.apply(current.eq5d_usual_activities),
            eq5d_pain_discomfort: self.eq5d_pain_discomfort.apply(current.eq5d_pain_discomfort),
            eq5d_anxiety_depression: self.eq5d_anxiety_depression.apply(current.eq5d_anxiety_depression),
            eq5d_vas_score: self.eq5d_vas_score.apply(current.eq5d_vas_score),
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

/// Update.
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

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/patient-reported-outcome-measures/patient_reported_outcome_measures/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
