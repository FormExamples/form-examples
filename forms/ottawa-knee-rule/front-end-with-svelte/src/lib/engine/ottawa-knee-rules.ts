import type { OttawaRule, YesNo } from './types';

/** A yes/no answer as a truth value; null when unanswered. */
function known(v: YesNo): boolean | null {
  return v === 'yes' ? true : v === 'no' ? false : null;
}

/**
 * Declarative Ottawa Knee Rule decision rules.
 *
 * The Ottawa Knee Rule has five objective bedside criteria. Each rule below
 * evaluates the patient data and returns true when its criterion is PRESENT,
 * false when it is absent, and null when a needed answer is missing.
 * This is a DECISION RULE, not a score: the grader (`ottawa-knee-grader.ts`)
 * applies ANY-of (logical OR) logic — a knee radiograph is indicated when at
 * least one criterion fires. There are no points and no total.
 *
 * Criterion 2 is special: patellar tenderness indicates imaging ONLY when it is
 * isolated, i.e. there is no other bony tenderness. Patellar tenderness WITH
 * other bony tenderness does NOT fire this criterion (though the other bony
 * tenderness is surfaced as a flagged issue by `flagged-issues.ts`).
 *
 * Rows mirror the `ottawa_knee_rule_grade_rule` SQL table.
 */
export const ottawaRules: OttawaRule[] = [
  // ─── CRITERION 1: AGE >= 55 ───────────────────────────────────
  {
    id: 'R-AGE-01',
    criterion: 'age',
    category: 'age',
    description: 'Age 55 years or older',
    evaluate: (d) => (d.age.ageYears === null ? null : d.age.ageYears >= 55)
  },

  // ─── CRITERION 2: ISOLATED PATELLAR TENDERNESS ────────────────
  // Fires only when patellar tenderness is present AND there is no other bony
  // tenderness (isolation). It is absent as soon as either half fails, and
  // unknown while an unanswered half could still complete it.
  {
    id: 'R-ISOLATED-PATELLAR-01',
    criterion: 'isolated-patellar-tenderness',
    category: 'bony-tenderness',
    description:
      'Isolated tenderness of the patella (patellar tenderness with no other bony tenderness of the knee)',
    evaluate: (d) => {
      const patellar = known(d.tenderness.patellarTenderness);
      const other = known(d.tenderness.otherBonyTenderness);
      if (patellar === false || other === true) return false;
      return patellar === null || other === null ? null : true;
    }
  },

  // ─── CRITERION 3: FIBULAR HEAD TENDERNESS ─────────────────────
  {
    id: 'R-FIBULAR-HEAD-01',
    criterion: 'fibular-head-tenderness',
    category: 'bony-tenderness',
    description: 'Tenderness at the head of the fibula',
    evaluate: (d) => known(d.tenderness.fibularHeadTenderness)
  },

  // ─── CRITERION 4: UNABLE TO FLEX TO 90 DEGREES ────────────────
  {
    id: 'R-FLEXION-01',
    criterion: 'flexion',
    category: 'range-of-motion',
    description: 'Inability to flex the knee to 90 degrees',
    evaluate: (d) => known(d.flexion.unableToFlex90)
  },

  // ─── CRITERION 5: UNABLE TO BEAR WEIGHT ───────────────────────
  {
    id: 'R-WEIGHT-BEARING-01',
    criterion: 'weight-bearing',
    category: 'weight-bearing',
    description:
      'Inability to bear weight — take four steps (transferring weight twice onto each leg) — both immediately after the injury and in the emergency department',
    evaluate: (d) => known(d.weightBearing.unableToBearWeight)
  }
];
