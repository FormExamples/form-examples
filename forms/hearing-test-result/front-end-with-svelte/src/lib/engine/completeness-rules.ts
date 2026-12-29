import type { HearingResult, FiredRule } from './types';
import { hasInvalidPta, hasValidPta } from './utils';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: HearingResult) => boolean;
}

/**
 * The five mandatory report sections per BSA / NICE reporting standards:
 * clinical history, test reliability, measurements (pure-tone averages),
 * findings, and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => r.clinicalHistory.trim() !== ''
  },
  {
    ruleId: 'R-COMP-RELIABILITY-01',
    category: 'reliability',
    label: 'test reliability',
    present: (r) => r.testReliability !== ''
  },
  {
    ruleId: 'R-COMP-MEASUREMENTS-01',
    category: 'measurements',
    label: 'pure-tone average measurements',
    present: (r) => r.pureToneAverageRightDb !== null || r.pureToneAverageLeftDb !== null
  },
  {
    ruleId: 'R-COMP-FINDINGS-01',
    category: 'findings',
    label: 'findings narrative',
    present: (r) => r.findingsNarrative.trim() !== ''
  },
  {
    ruleId: 'R-COMP-IMPRESSION-01',
    category: 'impression',
    label: 'impression',
    present: (r) => r.impression.trim() !== ''
  }
];

/**
 * Axis C — report completeness.
 *
 * Returns the percentage (0–100, rounded) of mandatory report sections that
 * are present, plus an audit-trail rule for each missing section.
 */
export function gradeCompleteness(r: HearingResult): {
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
const conclusionItems: { label: string; recorded: (r: HearingResult) => boolean }[] = [
  {
    label: 'test type',
    recorded: (r) => r.testType !== ''
  },
  {
    label: 'test reliability',
    recorded: (r) => r.testReliability !== ''
  },
  {
    label: 'pure-tone averages for both ears, or normal hearing confirmed',
    recorded: (r) =>
      !hasInvalidPta(r) &&
      (r.normalHearing ||
        (hasValidPta(r.pureToneAverageRightDb) && hasValidPta(r.pureToneAverageLeftDb)))
  },
  {
    label: 'findings narrative',
    recorded: (r) => r.findingsNarrative.trim() !== ''
  },
  {
    label: 'impression',
    recorded: (r) => r.impression.trim() !== ''
  }
];

/** Labels of the items still to be recorded before the report can support a normal result. */
export function missingForConclusion(r: HearingResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
