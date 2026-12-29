import type { AmbulatoryBloodPressureResult, FiredRule } from './types';
import { recordingIsAdequate, recordingIsInadequate } from './utils';

export function hasAveragePair(r: AmbulatoryBloodPressureResult): boolean {
  return (
    (Number.isFinite(r.daytimeAverageSystolic) && Number.isFinite(r.daytimeAverageDiastolic)) ||
    (Number.isFinite(r.twentyFourHourAverageSystolic) &&
      Number.isFinite(r.twentyFourHourAverageDiastolic))
  );
}

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: AmbulatoryBloodPressureResult) => boolean;
}

/**
 * The five mandatory report sections per NICE NG136 / BIHS ABPM reporting:
 * clinical history, the averaged measurements, nocturnal dipping, findings,
 * and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => r.clinicalHistory.trim() !== ''
  },
  {
    ruleId: 'R-COMP-AVERAGES-01',
    category: 'averages',
    label: 'averaged blood-pressure measurements',
    present: hasAveragePair
  },
  {
    ruleId: 'R-COMP-DIPPING-01',
    category: 'dipping',
    label: 'nocturnal dipping',
    present: (r) => r.nocturnalDipPercent !== null || r.dipperStatus !== ''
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
export function gradeCompleteness(r: AmbulatoryBloodPressureResult): {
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
const conclusionItems: {
  label: string;
  recorded: (r: AmbulatoryBloodPressureResult) => boolean;
}[] = [
  {
    label: 'recording adequacy',
    recorded: (r) => recordingIsAdequate(r) || recordingIsInadequate(r)
  },
  {
    label: 'daytime or 24-hour average blood pressure',
    recorded: hasAveragePair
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
export function missingForConclusion(r: AmbulatoryBloodPressureResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
