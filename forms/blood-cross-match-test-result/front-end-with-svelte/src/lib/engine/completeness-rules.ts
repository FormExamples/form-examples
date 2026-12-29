import { claimsUnits, validUnitCount } from './utils';
import type { BloodCrossMatchResult, FiredRule } from './types';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: BloodCrossMatchResult) => boolean;
}

/**
 * The five mandatory report sections per BSH pre-transfusion compatibility
 * reporting: clinical history, grouping, antibody screen, crossmatch, and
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
    ruleId: 'R-COMP-GROUPING-01',
    category: 'grouping',
    label: 'ABO / RhD grouping',
    present: (r) =>
      ['a', 'b', 'ab', 'o'].includes(r.aboGroup) && ['negative', 'positive'].includes(r.rhdGroup)
  },
  {
    ruleId: 'R-COMP-ANTIBODY-01',
    category: 'antibody-screen',
    label: 'antibody screen',
    present: (r) => ['negative', 'positive'].includes(r.antibodyScreenResult)
  },
  {
    ruleId: 'R-COMP-CROSSMATCH-01',
    category: 'crossmatch',
    label: 'crossmatch / compatibility outcome',
    present: (r) =>
      ['compatible', 'incompatible', 'electronic-issue', 'not-performed'].includes(
        r.crossmatchResult
      )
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
export function gradeCompleteness(r: BloodCrossMatchResult): {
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
const conclusionItems: { label: string; recorded: (r: BloodCrossMatchResult) => boolean }[] = [
  {
    label: 'ABO and RhD group',
    recorded: (r) =>
      ['a', 'b', 'ab', 'o'].includes(r.aboGroup) && ['negative', 'positive'].includes(r.rhdGroup)
  },
  {
    label: 'antibody screen',
    recorded: (r) => ['negative', 'positive'].includes(r.antibodyScreenResult)
  },
  {
    label: 'crossmatch outcome',
    recorded: (r) =>
      ['compatible', 'incompatible', 'electronic-issue', 'not-performed'].includes(
        r.crossmatchResult
      )
  },
  {
    label: 'component',
    recorded: (r) =>
      !claimsUnits(r) ||
      ['red-cells', 'platelets', 'fresh-frozen-plasma', 'cryoprecipitate'].includes(r.component)
  },
  {
    label: 'positive count of units crossmatched',
    recorded: (r) =>
      r.crossmatchResult !== 'compatible' ||
      (validUnitCount(r.unitsCrossmatched) && r.unitsCrossmatched > 0)
  },
  {
    label: 'units available',
    recorded: (r) => !claimsUnits(r) || validUnitCount(r.unitsAvailable)
  },
  {
    label: 'impression',
    recorded: (r) => !!r.impression?.trim()
  }
];

/** Labels of the items still to be recorded before the report can support a normal result. */
export function missingForConclusion(r: BloodCrossMatchResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
