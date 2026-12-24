import type { HolterRequest, FiredRule } from './types';

// ──────────────────────────────────────────────
// Axis C — Request completeness (mandatory-field checklist)
// ──────────────────────────────────────────────
//
// Each tracked field carries a weight. Indication and clinical question are
// weighted highest because they drive every other axis. Completeness is the
// weighted percentage of points present.

interface FieldCheck {
  weight: number;
  present: (d: HolterRequest) => boolean;
  ruleId: string;
  label: string;
}

const COMPLETENESS_FIELDS: FieldCheck[] = [
  {
    weight: 3,
    present: (d) => !!d.request.primaryIndication,
    ruleId: 'R-COMPLETE-INDICATION',
    label: 'primary indication'
  },
  {
    weight: 3,
    present: (d) => d.request.clinicalQuestion.trim() !== '',
    ruleId: 'R-COMPLETE-CLINICAL-QUESTION',
    label: 'clinical question'
  },
  {
    weight: 2,
    present: (d) => !!d.request.monitorType,
    ruleId: 'R-COMPLETE-MONITOR-TYPE',
    label: 'monitor type'
  },
  {
    weight: 2,
    present: (d) => !!d.symptoms.symptomFrequency,
    ruleId: 'R-COMPLETE-SYMPTOM-FREQUENCY',
    label: 'symptom frequency'
  },
  {
    weight: 1,
    present: (d) => !!d.patient.givenName && !!d.patient.familyName,
    ruleId: 'R-COMPLETE-PATIENT-NAME',
    label: 'patient name'
  },
  {
    weight: 1,
    present: (d) => !!d.patient.nhsNumber,
    ruleId: 'R-COMPLETE-NHS-NUMBER',
    label: 'NHS number'
  },
  {
    weight: 1,
    present: (d) => !!d.patient.dateOfBirth,
    ruleId: 'R-COMPLETE-DOB',
    label: 'date of birth'
  },
  {
    weight: 1,
    present: (d) => !!d.clinician.clinicianName,
    ruleId: 'R-COMPLETE-CLINICIAN',
    label: 'requesting clinician'
  },
  {
    weight: 1,
    present: (d) => !!d.clinician.referralDate,
    ruleId: 'R-COMPLETE-REFERRAL-DATE',
    label: 'referral date'
  },
  {
    weight: 1,
    present: (d) => !!d.triage.urgency,
    ruleId: 'R-COMPLETE-URGENCY',
    label: 'requested urgency'
  }
];

/**
 * Axis C — compute weighted completeness (0–100, rounded) and the
 * missing-field audit rules.
 */
export function scoreCompleteness(data: HolterRequest): {
  percent: number;
  firedRules: FiredRule[];
} {
  let totalWeight = 0;
  let presentWeight = 0;
  const firedRules: FiredRule[] = [];

  for (const f of COMPLETENESS_FIELDS) {
    totalWeight += f.weight;
    if (f.present(data)) {
      presentWeight += f.weight;
    } else {
      firedRules.push({
        ruleId: f.ruleId,
        axis: 'completeness',
        category: 'missing-field',
        description: `Missing ${f.label}.`
      });
    }
  }

  const percent = totalWeight === 0 ? 0 : Math.round((presentWeight / totalWeight) * 100);
  return { percent, firedRules };
}
