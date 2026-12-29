import type { CardiologyResponse, FiredRule } from './types';
import { hasAnyCardiacFinding, hasCardiacDiagnosis, hasCriticalFinding, validLvef } from './utils';

/** A mandatory response section, used to compute Axis C completeness. */
interface SectionCheck {
  advice?: boolean;
  ruleId: string;
  category: string;
  label: string;
  present: (r: CardiologyResponse) => boolean;
}

function recorded(value: unknown) {
  return typeof value === 'string' && value.trim() !== '';
}

function recognizedDiagnosis(r: CardiologyResponse) {
  return (
    hasCardiacDiagnosis(r) ||
    ['non-cardiac', 'no-abnormality', 'other'].includes(r.primaryDiagnosisCategory)
  );
}

/**
 * The five mandatory response sections per the NHS e-Referral advice-and-
 * guidance / counter-referral model: clinical summary, examination, diagnosis,
 * management plan, and recommended follow-up.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-SUMMARY-01',
    category: 'summary',
    label: 'clinical summary',
    present: (r) => recorded(r.clinicalSummary)
  },
  {
    ruleId: 'R-COMP-EXAMINATION-01',
    category: 'examination',
    label: 'examination findings',
    present: (r) => recorded(r.examinationFindings)
  },
  {
    ruleId: 'R-COMP-DIAGNOSIS-01',
    category: 'diagnosis',
    label: 'diagnosis',
    present: (r) => recognizedDiagnosis(r) || recorded(r.diagnosisNarrative)
  },
  {
    ruleId: 'R-COMP-MANAGEMENT-01',
    category: 'management',
    advice: true,
    label: 'management plan',
    present: (r) => recorded(r.managementPlan)
  },
  {
    ruleId: 'R-COMP-FOLLOWUP-01',
    category: 'follow-up',
    advice: true,
    label: 'recommended follow-up',
    present: (r) => recorded(r.recommendedFollowUp)
  }
];

/**
 * Axis C — response completeness.
 *
 * Returns the percentage (0–100, rounded) of mandatory response sections that
 * are present, plus an audit-trail rule for each missing section.
 */
export function gradeCompleteness(r: CardiologyResponse): {
  completenessPercent: number;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  let presentCount = 0;

  for (const section of sections) {
    if (section.present(r)) {
      presentCount += 1;
    } else {
      firedRules.push({
        ruleId: section.ruleId,
        axis: 'completeness',
        category: section.category,
        description: `Mandatory response section missing: ${section.label}.`
      });
    }
  }

  const completenessPercent = Math.round((presentCount / sections.length) * 100);
  return { completenessPercent, firedRules };
}

/** Missing advice blocks routine discharge independently of classification. */
export function missingAdvice(r: CardiologyResponse) {
  return sections.filter((item) => item.advice && !item.present(r)).map((item) => item.label);
}

export function missingForConclusion(r: CardiologyResponse) {
  const missing = sections
    .filter((item) => !item.advice && !item.present(r))
    .map((item) => item.label);
  if (hasCardiacDiagnosis(r) && !hasAnyCardiacFinding(r) && !hasCriticalFinding(r)) {
    missing.push('structured finding behind the cardiac diagnosis');
  }
  if (recorded(r.primaryDiagnosisCategory) && !recognizedDiagnosis(r)) {
    missing.push('valid diagnosis category');
  }
  const ef: unknown = r.lvEjectionFractionPercent;
  if (ef != null && !(typeof ef === 'string' && !recorded(ef)) && !validLvef(ef)) {
    missing.push('valid LVEF (0–100%)');
  }
  return missing;
}
