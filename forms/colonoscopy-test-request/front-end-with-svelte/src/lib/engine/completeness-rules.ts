import { INDICATION_PROCEDURE_MAP } from './appropriateness-rules';
// ──────────────────────────────────────────────
// Axis C — Request completeness (mandatory-field checklist)
//
// Each tracked field carries a weight. Indication and clinical question are
// weighted highest because they drive every other axis. Completeness is the
// percentage of weighted points present. Rule IDs (R-COMPLETE-*) are stable
// across every front-end and the back-end.
// ──────────────────────────────────────────────

import type { ColonoscopyRequest, FiredRule } from './types';

/** FIT threshold in micrograms of haemoglobin per gram of faeces. */
export const FIT_POSITIVE_THRESHOLD = 10;

export function fitPresent(d: ColonoscopyRequest) {
  return validMeasurement(d.redFlags.fitResultUgG);
}

export function validMeasurement(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function recorded(value: unknown) {
  return typeof value === 'string' && value.trim() !== '';
}

function validDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

interface CompletenessField {
  weight: number;
  present: (d: ColonoscopyRequest) => boolean;
  ruleId: string;
  label: string;
}

const COMPLETENESS_FIELDS: CompletenessField[] = [
  {
    weight: 3,
    present: (d) => Object.hasOwn(INDICATION_PROCEDURE_MAP, d.request.primaryIndication),
    ruleId: 'R-COMPLETE-INDICATION',
    label: 'primary indication'
  },
  {
    weight: 3,
    present: (d) => recorded(d.request.clinicalQuestion),
    ruleId: 'R-COMPLETE-CLINICAL-QUESTION',
    label: 'clinical question'
  },
  {
    weight: 2,
    present: (d) =>
      ['colonoscopy', 'flexible-sigmoidoscopy', 'ct-colonography', 'other'].includes(
        d.request.procedure
      ),
    ruleId: 'R-COMPLETE-PROCEDURE',
    label: 'requested procedure'
  },
  { weight: 2, present: (d) => fitPresent(d), ruleId: 'R-COMPLETE-FIT', label: 'FIT result' },
  {
    weight: 1,
    present: (d) => ['I', 'II', 'III', 'IV', 'V'].includes(d.fitness.asaGrade),
    ruleId: 'R-COMPLETE-ASA',
    label: 'ASA grade'
  },
  {
    weight: 1,
    present: (d) => recorded(d.patient.givenName) && recorded(d.patient.familyName),
    ruleId: 'R-COMPLETE-PATIENT-NAME',
    label: 'patient name'
  },
  {
    weight: 1,
    present: (d) => recorded(d.patient.nhsNumber),
    ruleId: 'R-COMPLETE-NHS-NUMBER',
    label: 'NHS number'
  },
  {
    weight: 1,
    present: (d) => validDate(d.patient.dateOfBirth),
    ruleId: 'R-COMPLETE-DOB',
    label: 'date of birth'
  },
  {
    weight: 1,
    present: (d) => recorded(d.clinician.clinicianName),
    ruleId: 'R-COMPLETE-CLINICIAN',
    label: 'requesting clinician'
  },
  {
    weight: 1,
    present: (d) => validDate(d.clinician.referralDate),
    ruleId: 'R-COMPLETE-REFERRAL-DATE',
    label: 'referral date'
  },
  {
    weight: 1,
    present: (d) => ['routine', 'urgent', 'two-week-wait', 'emergency'].includes(d.triage.urgency),
    ruleId: 'R-COMPLETE-URGENCY',
    label: 'requested urgency'
  }
];

/** Compute weighted completeness 0–100 and the missing-field rules. */
export function scoreCompleteness(data: ColonoscopyRequest): {
  percent: number;
  missing: FiredRule[];
  review: string[];
} {
  const review: string[] = [];
  let totalWeight = 0;
  let presentWeight = 0;
  const missing: FiredRule[] = [];
  for (const f of COMPLETENESS_FIELDS) {
    totalWeight += f.weight;
    if (f.present(data)) {
      presentWeight += f.weight;
    } else {
      review.push(f.label);
      missing.push({
        ruleId: f.ruleId,
        axis: 'completeness',
        category: 'missing-field',
        description: `Missing ${f.label}.`
      });
    }
  }
  const percent = totalWeight === 0 ? 0 : Math.round((presentWeight / totalWeight) * 100);
  // Additional safety checks do not change the existing 17-point checklist.
  if (!['outpatient', 'inpatient', 'community', 'emergency'].includes(data.patient.setting))
    review.push('patient setting');
  const { weightLoss, anaemia, rectalBleeding, abdominalMass } = data.redFlags;
  if (![weightLoss, anaemia, rectalBleeding, abdominalMass].every((v) => typeof v === 'boolean'))
    review.push('red flags');
  const { takingAnticoagulant, takingAntiplatelet } = data.medication;
  if (typeof takingAnticoagulant !== 'boolean' || typeof takingAntiplatelet !== 'boolean')
    review.push('antithrombotic medication');
  if (typeof data.fitness.fitForBowelPrep !== 'boolean') review.push('bowel preparation fitness');
  if (typeof data.fitness.chronicKidneyDisease !== 'boolean') review.push('kidney disease history');
  const egfr: unknown = data.fitness.egfrMlMin;
  if (egfr != null && egfr !== '' && !validMeasurement(egfr)) review.push('valid eGFR');
  if (
    data.request.primaryIndication === 'positive-fit' &&
    fitPresent(data) &&
    Number(data.redFlags.fitResultUgG) < FIT_POSITIVE_THRESHOLD
  ) {
    review.push('positive FIT indication conflicts with the measured value');
  }
  return { percent, missing, review };
}
