import type { CardiologyRequest, FiredRule } from './types.js';

interface TrackedField {
  ruleId: string;
  label: string;
  weight: number;
  present: (d: CardiologyRequest) => boolean;
}

const filled = (value: string) => value.trim() !== '';

/** The reason and the clinical question weigh most: every other axis needs them. */
const FIELDS: TrackedField[] = [
  {
    ruleId: 'R-COMPLETE-REASON',
    label: 'referral reason',
    weight: 3,
    present: (d) => filled(d.request.referralReason)
  },
  {
    ruleId: 'R-COMPLETE-CLINICAL-QUESTION',
    label: 'clinical question',
    weight: 3,
    present: (d) => filled(d.request.clinicalQuestion)
  },
  {
    ruleId: 'R-COMPLETE-SERVICE',
    label: 'requested service',
    weight: 2,
    present: (d) => filled(d.request.requestedService)
  },
  {
    ruleId: 'R-COMPLETE-PATIENT-NAME',
    label: 'patient name',
    weight: 1,
    present: (d) => filled(d.patient.givenName) && filled(d.patient.familyName)
  },
  {
    ruleId: 'R-COMPLETE-NHS-NUMBER',
    label: 'NHS number',
    weight: 1,
    present: (d) => filled(d.patient.nhsNumber)
  },
  {
    ruleId: 'R-COMPLETE-DOB',
    label: 'date of birth',
    weight: 1,
    present: (d) => filled(d.patient.dateOfBirth)
  },
  {
    ruleId: 'R-COMPLETE-CLINICIAN',
    label: 'referring clinician',
    weight: 1,
    present: (d) => filled(d.clinician.clinicianName)
  },
  {
    ruleId: 'R-COMPLETE-REFERRAL-DATE',
    label: 'referral date',
    weight: 1,
    present: (d) => filled(d.clinician.referralDate)
  },
  {
    ruleId: 'R-COMPLETE-URGENCY',
    label: 'requested urgency',
    weight: 1,
    present: (d) => filled(d.triage.urgency)
  }
];

/** Axis C: weighted percentage of the mandatory fields present, 0 to 100. */
export function gradeCompleteness(d: CardiologyRequest): {
  percent: number;
  firedRules: FiredRule[];
} {
  const total = FIELDS.reduce((sum, f) => sum + f.weight, 0);
  const missing = FIELDS.filter((f) => !f.present(d));
  const lost = missing.reduce((sum, f) => sum + f.weight, 0);
  return {
    percent: Math.round(((total - lost) / total) * 100),
    firedRules: missing.map((f) => ({
      ruleId: f.ruleId,
      axis: 'completeness',
      category: 'missing-field',
      description: `Missing ${f.label}.`
    }))
  };
}
