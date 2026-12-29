import type { BiopsyResult, FiredRule } from './types';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: BiopsyResult) => boolean;
}

/**
 * The five mandatory report sections per RCPath cancer-dataset reporting
 * standards: clinical history, macroscopic description, microscopic
 * description, diagnosis, and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => !!r.clinicalHistory?.trim()
  },
  {
    ruleId: 'R-COMP-MACROSCOPIC-01',
    category: 'macroscopic',
    label: 'macroscopic description',
    present: (r) => !!r.macroscopicDescription?.trim()
  },
  {
    ruleId: 'R-COMP-MICROSCOPIC-01',
    category: 'microscopic',
    label: 'microscopic description',
    present: (r) => !!r.microscopicDescription?.trim()
  },
  {
    ruleId: 'R-COMP-DIAGNOSIS-01',
    category: 'diagnosis',
    label: 'diagnosis',
    present: (r) => !!r.diagnosis?.trim()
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
export function gradeCompleteness(r: BiopsyResult): {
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
const conclusionItems: { label: string; recorded: (r: BiopsyResult) => boolean }[] = [
  {
    label: 'specimen adequacy',
    recorded: (r) => ['adequate', 'suboptimal', 'inadequate'].includes(r.specimenAdequacy)
  },
  {
    label: 'resection margins',
    recorded: (r) => ['clear', 'involved', 'close', 'not-applicable'].includes(r.resectionMargins)
  },
  {
    label: 'malignancy status',
    recorded: (r) => typeof r.malignancyPresent === 'boolean'
  },
  {
    label: 'lymphovascular invasion',
    recorded: (r) => typeof r.lymphovascularInvasion === 'boolean'
  },
  {
    label: 'microscopic description',
    recorded: (r) => !!r.microscopicDescription?.trim()
  },
  {
    label: 'diagnosis',
    recorded: (r) => !!r.diagnosis?.trim()
  },
  {
    label: 'impression',
    recorded: (r) => !!r.impression?.trim()
  }
];

/** Labels of the items still to be recorded before the report can support a normal result. */
export function missingForConclusion(r: BiopsyResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
