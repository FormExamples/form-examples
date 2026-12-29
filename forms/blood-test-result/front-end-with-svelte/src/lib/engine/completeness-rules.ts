import { hasSpecimenWarning } from './interpretation';
import type { BloodTestResult, FiredRule } from './types';
import { hasAnyResultValue } from './utils';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: BloodTestResult) => boolean;
}

/**
 * The five mandatory report sections per RCPath actionable-reporting standards:
 * clinical history, results, comparison, findings, and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => !!r.clinicalHistory?.trim()
  },
  {
    ruleId: 'R-COMP-RESULTS-01',
    category: 'results',
    label: 'result values',
    present: (r) => hasAnyResultValue(r)
  },
  {
    ruleId: 'R-COMP-COMPARISON-01',
    category: 'comparison',
    label: 'comparison with previous results',
    present: (r) => !!r.comparisonWithPrevious?.trim()
  },
  {
    ruleId: 'R-COMP-FINDINGS-01',
    category: 'findings',
    label: 'findings narrative',
    present: (r) => !!r.findingsNarrative?.trim()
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
export function gradeCompleteness(r: BloodTestResult): {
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
const conclusionItems: { label: string; recorded: (r: BloodTestResult) => boolean }[] = [
  {
    label: 'specimen type',
    recorded: (r) => ['serum', 'plasma', 'whole-blood'].includes(r.specimenType)
  },
  {
    label: 'specimen condition',
    recorded: (r) => r.specimenCondition === 'satisfactory' || hasSpecimenWarning(r)
  },
  {
    label: 'result values',
    recorded: (r) => hasAnyResultValue(r)
  },
  {
    label: 'overall result status',
    recorded: (r) => ['normal', 'abnormal', 'critical'].includes(r.overallResultStatus)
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
export function missingForConclusion(r: BloodTestResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
