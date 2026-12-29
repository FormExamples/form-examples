import type { DexaRequest, FiredRule } from './types';
import { validFrax } from './appropriateness-rules';

// ──────────────────────────────────────────────
// Axis C — Request completeness (mandatory-field checklist)
//
// Each tracked field carries a weight. Indication and clinical question are
// weighted highest because they drive every other axis. Completeness is the
// weighted percentage of points present.
// ──────────────────────────────────────────────

const INDICATIONS = new Set([
  'osteoporosis-screening',
  'fragility-fracture',
  'long-term-steroids',
  'early-menopause',
  'high-frax-risk',
  'monitoring-treatment',
  'secondary-osteoporosis',
  'other'
]);
const SCAN_REGIONS = new Set(['hip', 'spine', 'hip-and-spine', 'forearm', 'whole-body', 'other']);
const URGENCIES = new Set(['routine', 'urgent']);
const PREGNANCY_STATUSES = new Set(['not-pregnant', 'not-applicable', 'possible', 'pregnant']);

export function recorded(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

export function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validWeight(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 500;
}

/** Whether a FRAX major-fracture probability is present. */
function fraxPresent(d: DexaRequest): boolean {
  return validFrax(d.riskFactors.fraxMajorFracturePercent);
}

/** A mandatory request field, used to compute Axis C completeness. */
interface FieldCheck {
  weight: number;
  ruleId: string;
  label: string;
  present: (d: DexaRequest) => boolean;
}

const fields: FieldCheck[] = [
  {
    weight: 3,
    ruleId: 'R-COMPLETE-INDICATION',
    label: 'primary indication',
    present: (d) => INDICATIONS.has(d.request.primaryIndication)
  },
  {
    weight: 3,
    ruleId: 'R-COMPLETE-CLINICAL-QUESTION',
    label: 'clinical question',
    present: (d) => recorded(d.request.clinicalQuestion)
  },
  {
    weight: 2,
    ruleId: 'R-COMPLETE-SCAN-REGION',
    label: 'requested scan region',
    present: (d) => SCAN_REGIONS.has(d.request.scanRegion)
  },
  {
    weight: 2,
    ruleId: 'R-COMPLETE-FRAX',
    label: 'FRAX major-fracture probability',
    present: (d) => fraxPresent(d)
  },
  {
    weight: 1,
    ruleId: 'R-COMPLETE-PATIENT-NAME',
    label: 'patient name',
    present: (d) => recorded(d.patient.givenName) && recorded(d.patient.familyName)
  },
  {
    weight: 1,
    ruleId: 'R-COMPLETE-NHS-NUMBER',
    label: 'NHS number',
    present: (d) => recorded(d.patient.nhsNumber)
  },
  {
    weight: 1,
    ruleId: 'R-COMPLETE-DOB',
    label: 'date of birth',
    present: (d) => validDate(d.patient.dateOfBirth)
  },
  {
    weight: 1,
    ruleId: 'R-COMPLETE-CLINICIAN',
    label: 'requesting clinician',
    present: (d) => recorded(d.clinician.clinicianName)
  },
  {
    weight: 1,
    ruleId: 'R-COMPLETE-REFERRAL-DATE',
    label: 'referral date',
    present: (d) => validDate(d.clinician.referralDate)
  },
  {
    weight: 1,
    ruleId: 'R-COMPLETE-URGENCY',
    label: 'requested urgency',
    present: (d) => URGENCIES.has(d.triage.urgency)
  }
];

/**
 * Axis C — compute weighted completeness 0–100 and the missing-field rules.
 */
export function gradeCompleteness(d: DexaRequest): {
  completenessPercent: number;
  firedRules: FiredRule[];
  review: string[];
} {
  const firedRules: FiredRule[] = [];
  const review: string[] = [];
  let totalWeight = 0;
  let presentWeight = 0;

  for (const f of fields) {
    totalWeight += f.weight;
    if (f.present(d)) {
      presentWeight += f.weight;
    } else {
      review.push(f.label);
      firedRules.push({
        ruleId: f.ruleId,
        axis: 'completeness',
        category: 'missing-field',
        description: `Missing ${f.label}.`
      });
    }
  }

  const completenessPercent = Math.round((presentWeight / totalWeight) * 100);
  if (!PREGNANCY_STATUSES.has(d.patient.pregnancyStatus)) {
    review.push('pregnancy status');
  }
  const { previousFragilityFracture, longTermSteroids, parentalHipFracture, weightKg } =
    d.riskFactors;
  if (
    ![previousFragilityFracture, longTermSteroids, parentalHipFracture].every(
      (v) => typeof v === 'boolean'
    )
  ) {
    review.push('fracture risk factors');
  }
  if (weightKg != null && (weightKg as unknown) !== '' && !validWeight(weightKg)) {
    review.push('valid weight');
  }
  const prev = d.previousDexa.previousDexa;
  const prevDate = d.previousDexa.previousDexaDate;
  if (prev === 'normal' || prev === 'osteopenia' || prev === 'osteoporosis') {
    if (!validDate(prevDate)) review.push('previous DEXA date');
  } else if (prev !== '' && prev !== 'none' && prev !== 'unknown') {
    review.push('previous DEXA status');
  } else if (prevDate && !validDate(prevDate)) {
    review.push('valid previous DEXA date');
  }
  if (d.triage.requestedByDate && !validDate(d.triage.requestedByDate)) {
    review.push('valid requested-by date');
  }
  return { completenessPercent, firedRules, review };
}
