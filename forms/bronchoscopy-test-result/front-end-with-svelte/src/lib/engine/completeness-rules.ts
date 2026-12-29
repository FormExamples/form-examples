import { hasAnyAbnormalFinding, hasLimitingComplication } from './utils';
import type { BronchoscopyResult, FiredRule } from './types';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: BronchoscopyResult) => boolean;
}

const procedures = [
  'flexible-bronchoscopy',
  'ebus',
  'rigid-bronchoscopy',
  'bronchoalveolar-lavage',
  'other'
];

/**
 * The five mandatory report sections per BTS reporting standards:
 * clinical history, procedure / extent examined, findings, samples, and
 * impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => !!r.clinicalHistory?.trim()
  },
  {
    ruleId: 'R-COMP-PROCEDURE-01',
    category: 'procedure',
    label: 'procedure / extent examined',
    present: (r) => procedures.includes(r.procedure) && !!r.extentExamined?.trim()
  },
  {
    ruleId: 'R-COMP-FINDINGS-01',
    category: 'findings',
    label: 'findings narrative',
    present: (r) => !!r.findingsNarrative?.trim()
  },
  {
    ruleId: 'R-COMP-SAMPLES-01',
    category: 'samples',
    label: 'samples taken',
    present: (r) => !!r.samplesTaken?.trim()
  },
  {
    ruleId: 'R-COMP-IMPRESSION-01',
    category: 'impression',
    label: 'impression',
    present: (r) => !!r.impression?.trim()
  }
];

/**
 * Axis C — report completeness.
 *
 * Returns the percentage (0–100, rounded) of mandatory report sections that
 * are present, plus an audit-trail rule for each missing section.
 */
export function gradeCompleteness(r: BronchoscopyResult): {
  reportCompletenessPercent: number;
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
        description: `Mandatory report section missing: ${section.label}.`
      });
    }
  }

  const reportCompletenessPercent = Math.round((presentCount / sections.length) * 100);
  return { reportCompletenessPercent, firedRules };
}

/**
 * What a normal result rests on (spec section 3). History and comparison are not on the
 * list: a report without them is less complete, but its result still stands.
 */
const conclusionItems: { label: string; recorded: (r: BronchoscopyResult) => boolean }[] = [
  {
    label: 'procedure',
    recorded: (r) => procedures.includes(r.procedure)
  },
  {
    label: 'complication status',
    recorded: (r) =>
      ['none', 'bleeding', 'pneumothorax', 'hypoxia', 'other'].includes(r.complication)
  },
  {
    label: 'normal examination or a structured finding',
    recorded: (r) =>
      r.normalExamination === true || hasAnyAbnormalFinding(r) || hasLimitingComplication(r)
  },
  {
    label: 'extent examined',
    recorded: (r) => !!r.extentExamined?.trim()
  },
  {
    label: 'findings narrative',
    recorded: (r) => !!r.findingsNarrative?.trim()
  },
  {
    label: 'impression',
    recorded: (r) => !!r.impression?.trim()
  }
];

/** Labels of the items still to be recorded before the report can support a normal result. */
export function missingForConclusion(r: BronchoscopyResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
