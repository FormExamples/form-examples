import type { GeneticResult, FiredRule } from './types';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: GeneticResult) => boolean;
}

/**
 * The five mandatory report sections per ACGS genomic-reporting standards:
 * clinical history, test details, variants, interpretation, and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => r.clinicalHistory.trim() !== ''
  },
  {
    ruleId: 'R-COMP-TEST-DETAILS-01',
    category: 'test-details',
    label: 'test details (genes tested)',
    present: (r) => r.genesTested.trim() !== ''
  },
  {
    ruleId: 'R-COMP-VARIANTS-01',
    category: 'variants',
    label: 'variants detected',
    present: (r) => r.variantsDetected.trim() !== ''
  },
  {
    ruleId: 'R-COMP-INTERPRETATION-01',
    category: 'interpretation',
    label: 'interpretation',
    present: (r) => r.interpretation.trim() !== ''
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
export function gradeCompleteness(r: GeneticResult): {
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
const conclusionItems: { label: string; recorded: (r: GeneticResult) => boolean }[] = [
  {
    label: 'test type',
    recorded: (r) => r.testType !== ''
  },
  {
    label: 'sample type',
    recorded: (r) => r.sampleType !== ''
  },
  {
    label: 'genes tested',
    recorded: (r) => r.genesTested.trim() !== ''
  },
  {
    label: 'variant classification',
    recorded: (r) => r.variantClassification !== '' || r.noClinicallySignificantVariant
  },
  {
    label: 'interpretation',
    recorded: (r) => r.interpretation.trim() !== ''
  },
  {
    label: 'impression',
    recorded: (r) => r.impression.trim() !== ''
  }
];

/** Labels of the items still to be recorded before the report can support a normal result. */
export function missingForConclusion(r: GeneticResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
