import type { HolterMonitorResult, FiredRule } from './types';
import { hasValidAnalysedPercent, hasValidHeartRate } from './utils';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: HolterMonitorResult) => boolean;
}

/**
 * The five mandatory report sections per ambulatory ECG reporting standards:
 * clinical history, rhythm summary, rate summary, findings, and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => r.clinicalHistory.trim() !== ''
  },
  {
    ruleId: 'R-COMP-RHYTHM-01',
    category: 'rhythm-summary',
    label: 'rhythm summary (predominant rhythm)',
    present: (r) => r.predominantRhythm !== ''
  },
  {
    ruleId: 'R-COMP-RATE-01',
    category: 'rate-summary',
    label: 'rate summary (mean heart rate)',
    present: (r) => r.meanHeartRateBpm !== null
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
export function gradeCompleteness(r: HolterMonitorResult): {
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
const conclusionItems: { label: string; recorded: (r: HolterMonitorResult) => boolean }[] = [
  {
    label: 'monitor type',
    recorded: (r) => r.monitorType !== ''
  },
  {
    label: 'percentage of recording analysed',
    recorded: (r) => hasValidAnalysedPercent(r.analysedPercent)
  },
  {
    label: 'predominant rhythm',
    recorded: (r) => r.predominantRhythm !== ''
  },
  {
    label: 'mean heart rate',
    recorded: (r) => hasValidHeartRate(r.meanHeartRateBpm)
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
export function missingForConclusion(r: HolterMonitorResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
