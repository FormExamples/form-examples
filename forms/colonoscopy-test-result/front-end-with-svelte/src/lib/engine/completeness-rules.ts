import type { ColonoscopyResult, FiredRule } from './types';
import {
  COMPLICATIONS,
  EXTENTS,
  PREP_QUALITIES,
  PROCEDURES,
  hasAnyAbnormalFinding,
  hasLimitingComplication,
  validPolypCount,
  validPolypSize
} from './utils';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: ColonoscopyResult) => boolean;
}

/**
 * The five mandatory report sections per BSG / JAG reporting standards:
 * clinical history, procedure / extent, findings, impression, and follow-up.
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
    label: 'procedure and extent reached',
    present: (r) => PROCEDURES.includes(r.procedure) && EXTENTS.includes(r.extentReached)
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
  },
  {
    ruleId: 'R-COMP-FOLLOWUP-01',
    category: 'follow-up',
    label: 'recommended follow-up',
    present: (r) => !!r.recommendedFollowUp?.trim()
  }
];

/**
 * Axis C — report completeness.
 *
 * Returns the percentage (0–100, rounded) of mandatory report sections that
 * are present, plus an audit-trail rule for each missing section.
 */
export function gradeCompleteness(r: ColonoscopyResult): {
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
const conclusionItems: { label: string; recorded: (r: ColonoscopyResult) => boolean }[] = [
  {
    label: 'procedure',
    recorded: (r) => PROCEDURES.includes(r.procedure)
  },
  {
    label: 'extent reached',
    recorded: (r) => EXTENTS.includes(r.extentReached)
  },
  {
    label: 'bowel preparation quality',
    recorded: (r) => PREP_QUALITIES.includes(r.bowelPreparationQuality)
  },
  {
    label: 'complication status',
    recorded: (r) => COMPLICATIONS.includes(r.complication)
  },
  {
    label: 'normal examination or a structured finding',
    recorded: (r) =>
      r.normalExamination === true ||
      hasAnyAbnormalFinding(r) ||
      hasLimitingComplication(r) ||
      r.extentReached === 'incomplete' ||
      r.bowelPreparationQuality === 'poor'
  },
  {
    label: 'valid polyp measurements',
    recorded: (r) =>
      (r.polypCount == null || validPolypCount(r.polypCount)) &&
      (r.largestPolypMm == null || validPolypSize(r.largestPolypMm))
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
export function missingForConclusion(r: ColonoscopyResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
