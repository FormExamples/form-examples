import type { CytologyResult, FiredRule } from './types';
import { ADEQUACIES, SPECIMEN_TYPES } from './utils';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: CytologyResult) => boolean;
}

/**
 * The five mandatory report sections per RCPath cytopathology reporting
 * standards: clinical history, specimen adequacy, microscopic description,
 * diagnosis, and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => !!r.clinicalHistory?.trim()
  },
  {
    ruleId: 'R-COMP-ADEQUACY-01',
    category: 'adequacy',
    label: 'specimen adequacy',
    present: (r) => ADEQUACIES.includes(r.specimenAdequacy)
  },
  {
    ruleId: 'R-COMP-MICROSCOPY-01',
    category: 'microscopy',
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
export function gradeCompleteness(r: CytologyResult): {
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
const conclusionItems: { label: string; recorded: (r: CytologyResult) => boolean }[] = [
  {
    label: 'specimen type',
    recorded: (r) => SPECIMEN_TYPES.includes(r.specimenType)
  },
  {
    label: 'specimen adequacy',
    recorded: (r) => ADEQUACIES.includes(r.specimenAdequacy)
  },
  {
    label: 'malignancy and dysplasia status',
    recorded: (r) =>
      typeof r.malignancyPresent === 'boolean' && typeof r.dysplasiaPresent === 'boolean'
  },
  {
    label: 'microscopic description',
    recorded: (r) => !!r.microscopicDescription?.trim()
  },
  {
    label: 'result category or diagnosis',
    recorded: (r) => !!r.cytologyResultCategory?.trim() || !!r.diagnosis?.trim()
  },
  {
    label: 'HPV result for a cervical sample',
    recorded: (r) =>
      r.specimenType !== 'cervical-smear' ||
      r.hpvResult === 'negative' ||
      r.hpvResult === 'positive'
  },
  {
    label: 'impression',
    recorded: (r) => !!r.impression?.trim()
  }
];

/** Labels of the items still to be recorded before the report can support a normal result. */
export function missingForConclusion(r: CytologyResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
