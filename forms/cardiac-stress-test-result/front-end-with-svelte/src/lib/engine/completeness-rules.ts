import { hasHaemodynamicResponse, outcomeCount, validDukeScore } from './utils';
import type { CardiacStressResult, FiredRule } from './types';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: CardiacStressResult) => boolean;
}

/**
 * The five mandatory report sections per ACC/AHA exercise-testing reporting
 * standards: clinical history, protocol, haemodynamic response, findings, and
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
    ruleId: 'R-COMP-PROTOCOL-01',
    category: 'protocol',
    label: 'stress protocol',
    present: (r) => !!r.protocol?.trim()
  },
  {
    ruleId: 'R-COMP-HAEMODYNAMIC-01',
    category: 'haemodynamic',
    label: 'haemodynamic response',
    present: hasHaemodynamicResponse
  },
  {
    ruleId: 'R-COMP-FINDINGS-01',
    category: 'findings',
    label: 'structured findings',
    present: (r) => outcomeCount(r) === 1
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
export function gradeCompleteness(r: CardiacStressResult): {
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
const conclusionItems: { label: string; recorded: (r: CardiacStressResult) => boolean }[] = [
  {
    label: 'test type',
    recorded: (r) =>
      [
        'exercise-treadmill-ecg',
        'stress-echo',
        'dobutamine-stress-echo',
        'myocardial-perfusion-spect',
        'stress-cardiac-mri',
        'other'
      ].includes(r.testType)
  },
  {
    label: 'stress protocol',
    recorded: (r) => !!r.protocol?.trim()
  },
  {
    label: 'valid Duke treadmill score',
    recorded: (r) => r.dukeTreadmillScore == null || validDukeScore(r.dukeTreadmillScore)
  },
  {
    label: 'haemodynamic response',
    recorded: hasHaemodynamicResponse
  },
  {
    label: 'test outcome (positive, negative or inconclusive)',
    recorded: (r) => outcomeCount(r) === 1
  },
  {
    label: 'finding that made the test positive, or Duke treadmill score',
    recorded: (r) =>
      !r.testPositive ||
      r.ischaemicStChanges ||
      r.chestPainInduced ||
      r.arrhythmiaInduced ||
      r.bloodPressureResponse === 'hypotensive' ||
      validDukeScore(r.dukeTreadmillScore)
  },
  {
    label: 'impression',
    recorded: (r) => !!r.impression?.trim()
  }
];

/** Labels of the items still to be recorded before the report can support a normal result. */
export function missingForConclusion(r: CardiacStressResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
