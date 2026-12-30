import type { AssessmentData, GradingResult } from './types.js';

import { evaluatePregnancyDating } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePregnancyDating(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.gaWeeks !== null && complete) {
    if (ev.gaWeeks >= 41) {
      riskBand = 'post-term-induction-review';
      recommendedAction = `Late-/post-term (${ev.gaWeeks}w+${ev.gaRemDays}d; EDD ${ev.eddIso}) — offer induction of labour and increased fetal monitoring per NICE NG207.`;
    } else if (ev.gaWeeks >= 37) {
      riskBand = 'term-pregnancy';
      recommendedAction = `Term pregnancy (${ev.gaWeeks}w+${ev.gaRemDays}d; EDD ${ev.eddIso}) — verify fetal presentation, birth plan, and weekly antenatal checks.`;
    } else if (ev.gaWeeks >= 28) {
      riskBand = 'third-trimester';
      recommendedAction = `Third trimester (${ev.gaWeeks}w+${ev.gaRemDays}d; EDD ${ev.eddIso}) — 28w FBC/antibodies/anti-D if RhD-negative, pertussis/RSV vaccines, and symphysis-fundal growth tracking.`;
    } else if (ev.gaWeeks >= 14) {
      riskBand = 'second-trimester';
      recommendedAction = `Second trimester (${ev.gaWeeks}w+${ev.gaRemDays}d; EDD ${ev.eddIso}) — arrange 18–20+6 week anomaly ultrasound scan and GDM risk screening.`;
    } else {
      riskBand = 'first-trimester';
      recommendedAction = `First trimester (${ev.gaWeeks}w+${ev.gaRemDays}d; EDD ${ev.eddIso}) — book 11–14 week dating/CRL ultrasound (CRL supersedes LMP for final EDD per NICE NG201) and folic acid/vitamin D.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.gaWeeks,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}
