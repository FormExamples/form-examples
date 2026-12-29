import type { CoagulationResult, FiredRule } from './types';
import { recorded, invalidAssays, hasSpecimenQualityIssue, hasAnyResultValue } from './utils';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: CoagulationResult) => boolean;
}

/**
 * The five mandatory report sections per RCPath / BSH reporting standards:
 * clinical history, result values, comparison, findings, and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => recorded(r.clinicalHistory)
  },
  {
    ruleId: 'R-COMP-RESULT-VALUES-01',
    category: 'result-values',
    label: 'result values',
    present: (r) => hasAnyResultValue(r)
  },
  {
    ruleId: 'R-COMP-COMPARISON-01',
    category: 'comparison',
    label: 'comparison with previous results',
    present: (r) => recorded(r.comparisonWithPrevious)
  },
  {
    ruleId: 'R-COMP-FINDINGS-01',
    category: 'findings',
    label: 'findings narrative',
    present: (r) => recorded(r.findingsNarrative)
  },
  {
    ruleId: 'R-COMP-IMPRESSION-01',
    category: 'impression',
    label: 'impression',
    present: (r) => recorded(r.impression)
  }
];

/**
 * Axis C — report completeness.
 *
 * Returns the percentage (0–100, rounded) of mandatory report sections that
 * are present, plus an audit-trail rule for each missing section.
 */
export function gradeCompleteness(r: CoagulationResult): {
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
const conclusionItems: { label: string; recorded: (r: CoagulationResult) => boolean }[] = [
  {
    label: 'specimen condition',
    recorded: (r) => r.specimenCondition === 'satisfactory' || hasSpecimenQualityIssue(r)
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
    recorded: (r) => recorded(r.findingsNarrative)
  },
  {
    label: 'impression',
    recorded: (r) => recorded(r.impression)
  }
];

/** Labels of the items still to be recorded before the report can support a normal result. */
export function missingForConclusion(r: CoagulationResult): string[] {
  const missing = conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
  const invalid = invalidAssays(r);
  if (invalid.length) missing.push(`valid measurements (${invalid.join(', ')})`);
  return missing;
}
