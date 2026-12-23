import type { AssessmentData, FiredRule, GradingResult, PlanStatus } from './types';
import {
  PARKLAND_COEFFICIENT,
  FIRST_PHASE_HOURS,
  SECOND_PHASE_HOURS,
  URINE_CHILD_FACTOR,
  URINE_LOW_FACTOR,
  URINE_HIGH_FACTOR
} from './parkland-rules';
import { detectFlaggedIssues } from './flagged-issues';
import { urineTargetText } from './result-text';

/** Round a number to one decimal place (returns null unchanged). */
export function roundOne(n: number | null): number | null {
  if (n === null || n === undefined || Number.isNaN(n)) return null;
  return Math.round(n * 10) / 10;
}

/** True when a value is a finite number. */
function isNum(n: number | null): n is number {
  return n !== null && n !== undefined && typeof n === 'number' && !Number.isNaN(n);
}

/**
 * Compute the hours elapsed (as a float) between two datetime-local strings.
 * Returns null when either is missing or unparseable, or when the assessment is
 * before the injury: one of the two times is then wrong.
 */
export function computeHoursSinceInjury(injuryAt: string, assessedAt: string): number | null {
  if (!injuryAt || !assessedAt) return null;
  const injury = new Date(injuryAt).getTime();
  const assessed = new Date(assessedAt).getTime();
  if (Number.isNaN(injury) || Number.isNaN(assessed)) return null;
  const hours = (assessed - injury) / 3600000;
  return hours >= 0 ? hours : null;
}

/**
 * Pure function: compute the full Parkland fluid-resuscitation plan for the
 * supplied assessment data.
 *
 * Algorithm (spec §4):
 *   total24hVolumeMl = (weightKg != null && tbsaPercent != null)
 *                        ? 4 × weightKg × tbsaPercent : null
 *   first8hVolumeMl  = total24hVolumeMl != null ? total24hVolumeMl / 2 : null
 *   next16hVolumeMl  = total24hVolumeMl != null ? total24hVolumeMl / 2 : null
 *
 *   hoursSinceInjury      = both times known and in order ? hours between them : null
 *   remainingFirst8hHours = hoursSinceInjury != null ? max(8 − hoursSinceInjury, 0) : null
 *
 *   first8hRateMlPerHour  = remainingFirst8hHours > 0
 *                             ? first8hVolumeMl / remainingFirst8hHours
 *                             : null   // overdue: give outstanding volume now; or unknown
 *   next16hRateMlPerHour  = next16hVolumeMl != null ? next16hVolumeMl / 16 : null
 *
 *   urine-output target   = adult 0.5–1.0 × weightKg, child 1.0 × weightKg,
 *                           null when weight or age band is missing
 *
 * The 8h/16h split is measured from the TIME OF INJURY, not from arrival, so the
 * remaining first-phase window shrinks as time passes and the first-phase rate
 * rises accordingly. Missing weight or %TBSA yields null derived volumes, and
 * a missing time yields a null first-phase rate. It is never assumed that all 8
 * hours remain, because that would give too slow a rate.
 */
export function calculateParkland(data: AssessmentData): GradingResult {
  const weightKg = data.weight.weightKg;
  const tbsaPercent = data.burn.tbsaPercent;
  const injuryAt = data.injury.injuryAt;
  const assessedAt = data.context.assessedAt;

  const firedRules: FiredRule[] = [];

  // ─── Base formula and phase split ──────────────────────────────
  let total24hVolumeMl: number | null = null;
  let first8hVolumeMl: number | null = null;
  let next16hVolumeMl: number | null = null;

  if (isNum(weightKg) && isNum(tbsaPercent)) {
    total24hVolumeMl = PARKLAND_COEFFICIENT * weightKg * tbsaPercent;
    first8hVolumeMl = total24hVolumeMl / 2;
    next16hVolumeMl = total24hVolumeMl / 2;
    firedRules.push({
      id: 'R-TOTAL-VOLUME-01',
      instrument: 'volume',
      band: 'resuscitation',
      category: 'total-volume',
      description:
        `Total 24 h volume = 4 × ${weightKg} kg × ${tbsaPercent}% = ` +
        `${roundOne(total24hVolumeMl)} mL crystalloid`
    });
    firedRules.push({
      id: 'R-PHASE-SPLIT-01',
      instrument: 'phase-split',
      band: 'resuscitation',
      category: 'phase-split',
      description:
        `Half (${roundOne(first8hVolumeMl)} mL) in the first 8 h from injury; ` +
        `half (${roundOne(next16hVolumeMl)} mL) over the next 16 h`
    });
  } else {
    firedRules.push({
      id: 'R-TOTAL-VOLUME-INCOMPLETE-01',
      instrument: 'volume',
      band: 'unknown',
      category: 'missing-input',
      description: 'Total volume not computed — body weight and/or %TBSA is missing'
    });
  }

  // ─── Time-since-injury offset ──────────────────────────────────
  const hoursSinceInjury = computeHoursSinceInjury(injuryAt, assessedAt);
  const remainingFirst8hHours =
    hoursSinceInjury !== null ? Math.max(FIRST_PHASE_HOURS - hoursSinceInjury, 0) : null;

  if (hoursSinceInjury !== null && remainingFirst8hHours !== null) {
    firedRules.push({
      id: 'R-OFFSET-01',
      instrument: 'rate',
      band: remainingFirst8hHours > 0 ? 'resuscitation' : 'overdue',
      category: 'time-offset',
      description:
        `${roundOne(hoursSinceInjury)} h elapsed since injury; ` +
        `${roundOne(remainingFirst8hHours)} h of the first-8-h window remain`
    });
  } else {
    firedRules.push({
      id: 'R-OFFSET-INCOMPLETE-01',
      instrument: 'rate',
      band: 'unknown',
      category: 'missing-input',
      description:
        'First-phase rate not computed — the time since injury is not known, and a full 8 h is not assumed'
    });
  }

  // ─── Infusion rates ────────────────────────────────────────────
  let first8hRateMlPerHour: number | null = null;
  if (first8hVolumeMl !== null && remainingFirst8hHours !== null && remainingFirst8hHours > 0) {
    first8hRateMlPerHour = first8hVolumeMl / remainingFirst8hHours;
  }
  const next16hRateMlPerHour =
    next16hVolumeMl !== null ? next16hVolumeMl / SECOND_PHASE_HOURS : null;

  if (first8hVolumeMl !== null && remainingFirst8hHours === 0) {
    firedRules.push({
      id: 'R-OVERDUE-01',
      instrument: 'rate',
      band: 'overdue',
      category: 'overdue',
      description:
        'First-8-h window from injury has elapsed — give the outstanding ' +
        'first-phase volume as a priority and re-plan against the 24 h total'
    });
  }

  // ─── Urine-output titration target ─────────────────────────────
  const ageBand = data.identification.ageBand;
  let targetUrineOutputLowMlPerHour: number | null = null;
  let targetUrineOutputHighMlPerHour: number | null = null;

  if (isNum(weightKg) && ageBand !== '') {
    const child = ageBand === 'child';
    targetUrineOutputLowMlPerHour = (child ? URINE_CHILD_FACTOR : URINE_LOW_FACTOR) * weightKg;
    targetUrineOutputHighMlPerHour = (child ? URINE_CHILD_FACTOR : URINE_HIGH_FACTOR) * weightKg;
    const target = urineTargetText(
      { targetUrineOutputLowMlPerHour, targetUrineOutputHighMlPerHour },
      ageBand
    );
    firedRules.push({
      id: 'R-TITRATION-01',
      instrument: 'urine-output',
      band: 'resuscitation',
      category: 'urine-output',
      description: `Titrate to a urine output of ${target}`
    });
  }

  // ─── Overall plan status ───────────────────────────────────────
  let status: PlanStatus;
  if (total24hVolumeMl === null || remainingFirst8hHours === null) {
    status = 'incomplete';
  } else if (remainingFirst8hHours === 0) {
    status = 'overdue';
  } else {
    status = 'planned';
  }

  return {
    total24hVolumeMl,
    first8hVolumeMl,
    next16hVolumeMl,
    hoursSinceInjury,
    remainingFirst8hHours,
    first8hRateMlPerHour,
    next16hRateMlPerHour,
    targetUrineOutputLowMlPerHour,
    targetUrineOutputHighMlPerHour,
    status,
    firedRules,
    flaggedIssues: detectFlaggedIssues(data, { total24hVolumeMl, hoursSinceInjury }),
    timestamp: new Date().toISOString()
  };
}
