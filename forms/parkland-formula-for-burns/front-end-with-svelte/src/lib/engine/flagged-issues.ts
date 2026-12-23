import type { AssessmentData, FlaggedIssue } from './types';
import { FIRST_PHASE_HOURS, referralThreshold, resuscitationThreshold } from './parkland-rules';
import { urineFactorText } from './result-text';

/** Round a number to one decimal place (returns null unchanged). */
function roundOne(n: number | null): number | null {
  if (n === null || n === undefined || Number.isNaN(n)) return null;
  return Math.round(n * 10) / 10;
}

/**
 * Detect clinician-facing safety flags (red flags), independently of the
 * arithmetic (spec §5):
 *
 *   - Burn referral (high)                    — tbsaPercent >= 3 (adult) / >= 2 (child),
 *                                               or circumferential / deep
 *   - Resuscitation indicated (high)          — tbsaPercent >= 15 (adult) / >= 10 (child)
 *   - Below fluid threshold (medium)          — a plan is produced below that size
 *   - Inhalation / airway risk (high)         — inhalationSuspected == 'yes'
 *   - Escharotomy risk (high)                 — circumferentialOrDeep == 'yes'
 *   - Resuscitation overdue (high)            — hoursSinceInjury >= 8
 *   - Titrate to urine output (medium)        — always when a plan is produced
 *   - Special mechanism (medium)              — mechanism electrical / chemical
 *   - Incomplete assessment (low)             — weight, %TBSA, age band or a time missing
 *
 * Rows mirror the `parkland_formula_for_burns_grade_flag` SQL table
 * (flag_id, category, priority, description, suggested_action).
 */
export function detectFlaggedIssues(
  data: AssessmentData,
  grade: { total24hVolumeMl: number | null; hoursSinceInjury: number | null }
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];

  const weightKg = data.weight.weightKg;
  const tbsaPercent = data.burn.tbsaPercent;
  const ageBand = data.identification.ageBand;
  const inhalation = data.features.inhalationSuspected;
  const circumferentialOrDeep = data.features.circumferentialOrDeep;
  const mechanism = data.features.mechanism;

  const hoursSinceInjury = grade.hoursSinceInjury;
  const total24hVolumeMl = grade.total24hVolumeMl;

  // An unrecorded age band is judged as a child, whose thresholds are lower.
  const person =
    ageBand === 'adult' ? 'adult' : ageBand === 'child' ? 'child' : 'child (age band not recorded)';

  // ─── Burn referral (HIGH) ───────────────────────────────────
  const reasons: string[] = [];
  const referral = referralThreshold(ageBand);
  if (tbsaPercent !== null && tbsaPercent >= referral) {
    reasons.push(
      `%TBSA ${tbsaPercent}% is at or above the ${referral}% ${person} referral threshold`
    );
  }
  if (circumferentialOrDeep === 'yes') reasons.push('the burn is circumferential or deep');
  if (reasons.length > 0) {
    flags.push({
      id: 'F-MAJOR-BURN-REFERRAL-001',
      category: 'major-burn-referral',
      priority: 'high',
      description: `Referral criteria met: ${reasons.join('; ')}`,
      suggestedAction:
        'Refer to a specialized burn service per the National Burn Care Referral Guidance.'
    });
  }

  // ─── Formal resuscitation (HIGH), or a plan below that size (MEDIUM) ──
  const fluid = resuscitationThreshold(ageBand);
  if (tbsaPercent !== null && tbsaPercent >= fluid) {
    flags.push({
      id: 'F-RESUSCITATION-INDICATED-001',
      category: 'other',
      priority: 'high',
      description: `%TBSA ${tbsaPercent}% is at or above the ${fluid}% ${person} threshold for formal intravenous fluid resuscitation`,
      suggestedAction:
        'Start fluid resuscitation and arrange transfer with the specialized burn service.'
    });
  } else if (total24hVolumeMl !== null) {
    flags.push({
      id: 'F-BELOW-FLUID-THRESHOLD-001',
      category: 'other',
      priority: 'medium',
      description: `%TBSA ${tbsaPercent}% is below the ${fluid}% ${person} threshold at which formal intravenous fluid resuscitation usually starts`,
      suggestedAction:
        'Do not start this volume from the formula alone; seek specialist burns advice on fluids.'
    });
  }

  // ─── Inhalation / airway risk (HIGH) ────────────────────────
  if (inhalation === 'yes') {
    flags.push({
      id: 'F-INHALATION-AIRWAY-001',
      category: 'inhalation-airway',
      priority: 'high',
      description: 'Inhalation / airway injury suspected — airway oedema can develop rapidly',
      suggestedAction:
        'Assess the airway early; involve anaesthesia / critical care and ' +
        'consider intubation before oedema progresses.'
    });
  }

  // ─── Escharotomy risk (HIGH) ────────────────────────────────
  if (circumferentialOrDeep === 'yes') {
    flags.push({
      id: 'F-ESCHAROTOMY-RISK-001',
      category: 'escharotomy',
      priority: 'high',
      description:
        'Circumferential or deep burn present — risk of constriction and ' + 'compartment syndrome',
      suggestedAction:
        'Monitor distal perfusion and compartment pressures; seek surgical ' +
        'review for possible escharotomy.'
    });
  }

  // ─── Resuscitation overdue (HIGH) ───────────────────────────
  // Not for a burn too small to need the formal volume.
  const smallBurn = tbsaPercent !== null && tbsaPercent < fluid;
  if (hoursSinceInjury !== null && hoursSinceInjury >= FIRST_PHASE_HOURS && !smallBurn) {
    flags.push({
      id: 'F-RESUSCITATION-OVERDUE-001',
      category: 'resuscitation-overdue',
      priority: 'high',
      description:
        `${roundOne(hoursSinceInjury)} h have elapsed since injury — the ` +
        'first-8-h resuscitation window has passed',
      suggestedAction:
        'Give the outstanding first-phase volume, less any fluid already given, as a ' +
        'priority and re-plan the remainder against the 24 h total.'
    });
  }

  // ─── Titrate to urine output (MEDIUM) ───────────────────────
  if (total24hVolumeMl !== null) {
    flags.push({
      id: 'F-TITRATE-URINE-OUTPUT-001',
      category: 'titrate-to-urine-output',
      priority: 'medium',
      description:
        'The Parkland volume is a starting estimate only — fluids must be ' +
        'titrated to physiological endpoints',
      suggestedAction:
        `Titrate to a urine output of ${urineFactorText(ageBand)}; adjust the rate ` +
        'up or down and seek senior review if output falls.' +
        (ageBand === 'adult'
          ? ''
          : ' A child also needs maintenance fluid, which this plan leaves out.')
    });
  }

  // ─── Special mechanism (MEDIUM) ─────────────────────────────
  if (mechanism === 'electrical' || mechanism === 'chemical') {
    const mechLabel = mechanism === 'electrical' ? 'Electrical' : 'Chemical';
    flags.push({
      id: 'F-SPECIAL-MECHANISM-001',
      category: 'special-mechanism',
      priority: 'medium',
      description:
        `${mechLabel} injury — higher fluid requirement and risk of occult ` + 'deep-tissue damage',
      suggestedAction:
        'Discuss with a specialized burn service; for electrical injury monitor for ' +
        'rhabdomyolysis and arrhythmia and maintain a higher urine-output target.'
    });
  }

  // ─── Incomplete assessment (LOW) ────────────────────────────
  const missing: string[] = [];
  if (weightKg === null) missing.push('body weight');
  if (tbsaPercent === null) missing.push('%TBSA');
  if (ageBand === '') missing.push('age band');
  if (data.injury.injuryAt === '') missing.push('time of injury');
  if (data.context.assessedAt === '') missing.push('time of assessment');
  if (missing.length === 0 && hoursSinceInjury === null) {
    missing.push('a time of assessment that is after the time of injury');
  }
  if (missing.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-DATA-001',
      category: 'incomplete',
      priority: 'low',
      description: `Missing input(s): ${missing.join(', ')} — the plan cannot be fully derived`,
      suggestedAction: 'Record the missing value(s) and re-calculate the resuscitation plan.'
    });
  }

  // Sort: high > medium > low.
  const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}
