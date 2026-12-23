import type { EligibleConditionCode, Fp92aApplication, ValidationRule } from './types';
import { REQUIRED_ITEMS } from './completeness';
import { conditionStatus, type ConditionStatus } from './condition-status';
import { ageInYears, todayIso } from './utils';

/** The rule fires when the condition is selected and has this status. */
function selectedAs(code: EligibleConditionCode, status: ConditionStatus) {
  return (d: Fp92aApplication) =>
    d.conditions.includes(code) && conditionStatus(code, d) === status;
}

const ELIGIBLE: { id: string; code: EligibleConditionCode; message: string }[] = [
  {
    id: 'PERMANENT-FISTULA',
    code: 'permanent-fistula',
    message: 'Permanent fistula needing continuous surgical dressing or an appliance.'
  },
  {
    id: 'HYPOADRENALISM',
    code: 'hypoadrenalism',
    message: 'Hypoadrenalism for which specific substitution therapy is essential.'
  },
  {
    id: 'DI-OR-HYPOPIT',
    code: 'diabetes-insipidus-or-hypopituitarism',
    message: 'Diabetes insipidus or another form of hypopituitarism.'
  },
  {
    id: 'DIABETES',
    code: 'diabetes-mellitus-not-diet-only',
    message: 'Diabetes mellitus treated with more than diet alone.'
  },
  { id: 'HYPOPARA', code: 'hypoparathyroidism', message: 'Hypoparathyroidism.' },
  { id: 'MYASTHENIA', code: 'myasthenia-gravis', message: 'Myasthenia gravis.' },
  {
    id: 'MYXOEDEMA',
    code: 'myxoedema',
    message: 'Myxoedema: hypothyroidism needing thyroid hormone replacement.'
  },
  {
    id: 'EPILEPSY',
    code: 'epilepsy-on-anticonvulsant',
    message: 'Epilepsy needing continuous anticonvulsive therapy.'
  },
  {
    id: 'DISABILITY',
    code: 'continuing-physical-disability',
    message: 'Continuing physical disability: cannot go out without the help of another person.'
  },
  {
    id: 'CANCER',
    code: 'cancer-or-effects',
    message: 'Treatment for cancer, the effects of cancer, or the effects of cancer treatment.'
  }
];

/** The eligibility rules of spec/index.md section 3. */
export const fp92aRules: ValidationRule[] = [
  ...REQUIRED_ITEMS.map((item): ValidationRule => ({
    id: `FP92A-COMP-${item.id}`,
    category: 'completeness',
    priority: 'high',
    message: `Missing: ${item.label}.`,
    evaluate: item.isMissing
  })),
  {
    id: 'FP92A-COMP-CONDITION-SELECTED',
    category: 'completeness',
    priority: 'high',
    message: 'No qualifying condition is selected.',
    evaluate: (d) => d.conditions.length === 0
  },

  ...ELIGIBLE.map((rule): ValidationRule => ({
    id: `FP92A-ELIG-${rule.id}`,
    category: 'eligible-condition',
    priority: 'low',
    message: rule.message,
    evaluate: selectedAs(rule.code, 'confirmed')
  })),
  ...ELIGIBLE.map((rule): ValidationRule => ({
    id: `FP92A-DETAIL-${rule.id}`,
    category: 'completeness',
    priority: 'medium',
    message: `Condition selected but its detail is not complete. The published wording is: ${rule.message}`,
    evaluate: selectedAs(rule.code, 'needs-detail')
  })),

  {
    id: 'FP92A-DISQ-DIET-ONLY-DIABETES',
    category: 'disqualifying',
    priority: 'high',
    message: 'Diabetes treated by diet alone does not qualify.',
    evaluate: selectedAs('diabetes-mellitus-not-diet-only', 'excluded')
  },
  {
    id: 'FP92A-DISQ-TEMP-DISABILITY',
    category: 'disqualifying',
    priority: 'high',
    message: 'A temporary disability, such as a broken leg, does not qualify.',
    evaluate: (d) =>
      d.conditions.includes('continuing-physical-disability') && d.disabilityPermanent === 'no'
  },
  {
    id: 'FP92A-DISQ-CAN-GO-OUT-UNAIDED',
    category: 'disqualifying',
    priority: 'high',
    message:
      'A disability qualifies only when the patient cannot go out without the help of another person.',
    evaluate: (d) =>
      d.conditions.includes('continuing-physical-disability') && d.cannotLeaveHomeUnaided === 'no'
  },
  {
    id: 'FP92A-DISQ-NO-SUBSTITUTION-THERAPY',
    category: 'disqualifying',
    priority: 'high',
    message: 'Hypoadrenalism qualifies only when specific substitution therapy is essential.',
    evaluate: selectedAs('hypoadrenalism', 'excluded')
  },
  {
    id: 'FP92A-DISQ-NO-THYROID-REPLACEMENT',
    category: 'disqualifying',
    priority: 'high',
    message: 'Hypothyroidism qualifies only when it needs thyroid hormone replacement.',
    evaluate: selectedAs('myxoedema', 'excluded')
  },
  {
    id: 'FP92A-DISQ-NO-ANTICONVULSANT',
    category: 'disqualifying',
    priority: 'high',
    message: 'Epilepsy qualifies only when it needs continuous anticonvulsive therapy.',
    evaluate: selectedAs('epilepsy-on-anticonvulsant', 'excluded')
  },

  {
    id: 'FP92A-REDIRECT-PREGNANCY',
    category: 'redirect',
    priority: 'high',
    message:
      'Patient is pregnant or gave birth in the last 12 months: apply for the FW8 maternity exemption instead.',
    evaluate: (d) =>
      d.pregnancyStatus === 'pregnant' || d.pregnancyStatus === 'post-partum-within-12-months'
  },
  {
    id: 'FP92A-REDIRECT-AGE-60-PLUS',
    category: 'redirect',
    priority: 'medium',
    message: 'Patient is aged 60 or over: prescriptions are already free on age grounds.',
    evaluate: (d) => {
      const age = ageInYears(d.patientBirthDate);
      return age !== null && age >= 60;
    }
  },
  {
    id: 'FP92A-REDIRECT-AGE-UNDER-16',
    category: 'redirect',
    priority: 'medium',
    message: 'Patient is aged under 16: prescriptions are already free on age grounds.',
    evaluate: (d) => {
      const age = ageInYears(d.patientBirthDate);
      return age !== null && age < 16;
    }
  },
  {
    id: 'FP92A-REDIRECT-AGE-16-18-EDUCATION',
    category: 'redirect',
    priority: 'medium',
    message:
      'Patient is aged 16 to 18 in full-time education: prescriptions are already free on age grounds.',
    evaluate: (d) => {
      const age = ageInYears(d.patientBirthDate);
      return age !== null && age >= 16 && age <= 18 && d.fullTimeEducation === 'yes';
    }
  },

  {
    id: 'FP92A-RENEWAL-ACTIVE-CERT',
    category: 'renewal',
    priority: 'medium',
    message: 'The previous certificate has not expired yet: time the renewal to follow it.',
    evaluate: (d) => d.previousCertificateExpiry > todayIso()
  },
  {
    id: 'FP92A-RENEWAL-KIND',
    category: 'renewal',
    priority: 'medium',
    message:
      'A previous certificate is recorded but the application is marked as new: choose renewal or replacement.',
    evaluate: (d) =>
      d.applicationKind === 'new' &&
      (d.previousCertificateNumber !== '' || d.previousCertificateExpiry !== '')
  }
];
