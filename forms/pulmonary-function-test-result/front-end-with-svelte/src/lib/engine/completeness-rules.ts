import type { PulmonaryFunctionResult, FiredRule } from './types';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: PulmonaryFunctionResult) => boolean;
}

/**
 * The five mandatory report sections per ATS/ERS reporting standards:
 * clinical history, measured values, interpretation, findings, and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => r.clinicalHistory.trim() !== ''
  },
  {
    ruleId: 'R-COMP-MEASUREMENTS-01',
    category: 'measured-values',
    label: 'measured values',
    present: (r) => r.fev1Litres !== null || r.fvcLitres !== null || r.fev1FvcRatio !== null
  },
  {
    ruleId: 'R-COMP-INTERPRETATION-01',
    category: 'interpretation',
    label: 'ventilatory interpretation',
    present: (r) => r.ventilatoryPattern !== ''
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
export function gradeCompleteness(r: PulmonaryFunctionResult): {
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
const conclusionItems: { label: string; recorded: (r: PulmonaryFunctionResult) => boolean }[] = [
  {
    label: 'test quality',
    recorded: (r) => r.testQuality !== ''
  },
  {
    label: 'measured values',
    recorded: (r) =>
      r.fev1Litres !== null ||
      r.fvcLitres !== null ||
      r.fev1FvcRatio !== null ||
      r.peakExpiratoryFlow !== null ||
      r.dlcoPercentPredicted !== null
  },
  {
    label: 'ventilatory pattern',
    recorded: (r) => r.ventilatoryPattern !== ''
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
export function missingForConclusion(r: PulmonaryFunctionResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
