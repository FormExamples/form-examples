/**
 * Declarative Parkland-formula constants and thresholds.
 *
 * Unlike an additive score, the Parkland formula is a *calculation*: the total
 * 24-hour volume is computed once (see `parkland-grader.ts`) from body weight
 * and %TBSA, split 50/50 into the first-8-hour and next-16-hour phases (measured
 * from the time of injury), and an infusion rate is derived for each phase. The
 * constants below carry the coefficient, the mandated phase hours, the
 * urine-output titration factors, and the referral and fluid thresholds. Sources
 * are in spec/index.md §4 and §5. The values mirror the `parkland_formula_for_burns_grade_rule` SQL table.
 */

/** Parkland (Baxter) coefficient in mL per kg per %TBSA. */
export const PARKLAND_COEFFICIENT = 4;
/** Duration in hours of the first (rapid) resuscitation phase, from injury. */
export const FIRST_PHASE_HOURS = 8;
/** Duration in hours of the second resuscitation phase. */
export const SECOND_PHASE_HOURS = 16;

/** Low end of the adult urine-output target, mL/kg/h. */
export const URINE_LOW_FACTOR = 0.5;
/** High end of the adult urine-output target, mL/kg/h. */
export const URINE_HIGH_FACTOR = 1.0;
/** Child urine-output target, mL/kg/h. */
export const URINE_CHILD_FACTOR = 1.0;

/** %TBSA at or above which a burn is referred to a specialized burn service. */
export const REFERRAL_TBSA_ADULT = 3;
export const REFERRAL_TBSA_CHILD = 2;

/** %TBSA at or above which formal intravenous resuscitation usually starts. */
export const RESUSCITATION_TBSA_ADULT = 15;
export const RESUSCITATION_TBSA_CHILD = 10;

/** Referral threshold. An unrecorded age band takes the lower, child threshold. */
export function referralThreshold(ageBand: string): number {
  return ageBand === 'adult' ? REFERRAL_TBSA_ADULT : REFERRAL_TBSA_CHILD;
}

/** Fluid threshold. An unrecorded age band takes the lower, child threshold. */
export function resuscitationThreshold(ageBand: string): number {
  return ageBand === 'adult' ? RESUSCITATION_TBSA_ADULT : RESUSCITATION_TBSA_CHILD;
}
