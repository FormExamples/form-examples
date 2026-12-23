import type { UrinalysisResult, FiredRule } from './types';
import {
  hasOnlyIncidentalFinding,
  hasSignificantGrowth,
  hasUtiFeatures,
  isDipstickPositive,
  isDipstickStrong
} from './utils';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: UrinalysisResult) => boolean;
}

/**
 * The five mandatory report sections per UK SMI B41 / RCPath reporting
 * standards: clinical history, specimen, dipstick, microscopy/culture, and
 * impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => r.clinicalHistory.trim() !== ''
  },
  {
    ruleId: 'R-COMP-SPECIMEN-01',
    category: 'specimen',
    label: 'specimen type and condition',
    present: (r) => r.specimenType !== '' && r.specimenCondition !== ''
  },
  {
    ruleId: 'R-COMP-DIPSTICK-01',
    category: 'dipstick',
    label: 'dipstick results',
    present: (r) =>
      r.leucocytes !== '' ||
      r.nitrites !== '' ||
      r.protein !== '' ||
      r.blood !== '' ||
      r.glucose !== '' ||
      r.ketones !== '' ||
      r.bilirubin !== '' ||
      r.ph !== null ||
      r.specificGravity !== null
  },
  {
    ruleId: 'R-COMP-CULTURE-01',
    category: 'microscopy-culture',
    label: 'microscopy / culture',
    present: (r) =>
      r.cultureResult !== '' ||
      r.organismsSeen ||
      r.whiteCellCount.trim() !== '' ||
      r.redCellCount.trim() !== '' ||
      r.organismIsolated.trim() !== ''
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
export function gradeCompleteness(r: UrinalysisResult): {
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
const conclusionItems: { label: string; recorded: (r: UrinalysisResult) => boolean }[] = [
  {
    label: 'specimen condition',
    recorded: (r) => r.specimenCondition !== ''
  },
  {
    label: 'dipstick results (leucocytes, nitrites, protein, blood and glucose)',
    recorded: (r) =>
      r.leucocytes !== '' &&
      r.nitrites !== '' &&
      r.protein !== '' &&
      r.blood !== '' &&
      r.glucose !== ''
  },
  {
    label: 'overall result status',
    recorded: (r) => r.overallResultStatus !== ''
  },
  {
    label: 'finding behind the abnormal status',
    recorded: (r) =>
      r.overallResultStatus !== 'abnormal' ||
      hasSignificantGrowth(r) ||
      hasUtiFeatures(r) ||
      hasOnlyIncidentalFinding(r) ||
      isDipstickPositive(r.blood) ||
      isDipstickStrong(r.protein)
  },
  {
    label: 'impression',
    recorded: (r) => r.impression.trim() !== ''
  }
];

/** Labels of the items still to be recorded before the report can support a normal result. */
export function missingForConclusion(r: UrinalysisResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
