import type { EchocardiogramResult, FiredRule } from './types';
import {
  ECHO_TYPES,
  LV_FUNCTIONS,
  STUDY_QUALITIES,
  VALVE_GRADES,
  hasAnyAbnormalFinding,
  validLvef,
  validMm,
  valveGrades
} from './utils';

/** A mandatory report section, used to compute Axis C completeness. */
interface SectionCheck {
  ruleId: string;
  category: string;
  label: string;
  present: (r: EchocardiogramResult) => boolean;
}

/**
 * The six mandatory report sections per the British Society of Echocardiography
 * minimum dataset: clinical history, LV function, valves, pulmonary pressure,
 * findings narrative, and impression.
 */
const sections: SectionCheck[] = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => !!r.clinicalHistory?.trim()
  },
  {
    ruleId: 'R-COMP-LV-FUNCTION-01',
    category: 'lv-function',
    label: 'left-ventricular function',
    present: (r) => LV_FUNCTIONS.includes(r.lvFunction) || validLvef(r.lvEjectionFractionPercent)
  },
  {
    ruleId: 'R-COMP-VALVES-01',
    category: 'valves',
    label: 'valve assessment',
    present: (r) => valveGrades(r).some((g) => VALVE_GRADES.includes(g))
  },
  {
    ruleId: 'R-COMP-PULMONARY-01',
    category: 'pulmonary-pressure',
    label: 'pulmonary artery systolic pressure',
    present: (r) => validMm(r.pulmonaryArterySystolicPressureMmhg)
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
  }
];

/**
 * Axis C — report completeness.
 *
 * Returns the percentage (0–100, rounded) of mandatory report sections that
 * are present, plus an audit-trail rule for each missing section.
 */
export function gradeCompleteness(r: EchocardiogramResult): {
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
const conclusionItems: { label: string; recorded: (r: EchocardiogramResult) => boolean }[] = [
  {
    label: 'echo type',
    recorded: (r) => ECHO_TYPES.includes(r.echoType)
  },
  {
    label: 'study quality',
    recorded: (r) => STUDY_QUALITIES.includes(r.studyQuality)
  },
  {
    label: 'left-ventricular function',
    recorded: (r) => LV_FUNCTIONS.includes(r.lvFunction) || validLvef(r.lvEjectionFractionPercent)
  },
  {
    label: 'valid measurements',
    recorded: (r) =>
      (r.lvEjectionFractionPercent == null || validLvef(r.lvEjectionFractionPercent)) &&
      (r.lvInternalDiameterDiastoleMm == null || validMm(r.lvInternalDiameterDiastoleMm)) &&
      (r.pulmonaryArterySystolicPressureMmhg == null ||
        validMm(r.pulmonaryArterySystolicPressureMmhg))
  },
  {
    label: 'all four valve grades',
    recorded: (r) => valveGrades(r).every((g) => VALVE_GRADES.includes(g))
  },
  {
    label: 'normal study or an abnormal finding',
    recorded: (r) =>
      r.normalStudy === true ||
      hasAnyAbnormalFinding(r) ||
      r.studyQuality === 'poor' ||
      (r.studyQuality === 'limited' && !r.impression?.trim())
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
export function missingForConclusion(r: EchocardiogramResult): string[] {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}
