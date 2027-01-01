import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  // Zone from the total score, raised one level by the manual's rule for
  // dependence items 4-6 and for items 9 and 10.
  let level = ev.totalScore >= 20 ? 3 : ev.totalScore >= 16 ? 2 : ev.totalScore >= 8 ? 1 : 0;
  const steppedUp = ev.stepUp && level < 3;
  if (steppedUp) level += 1;
  const basis = (range: string) =>
    steppedUp
      ? `total ${ev.totalScore}, one level up: 2 or more on items 4–6, or 4 on item 9 or 10`
      : `WHO AUDIT ${range}`;
  const dependenceAdvice = ev.dependenceIndicated
    ? ' Assess for alcohol dependence and withdrawal risk before advising any change in drinking.'
    : '';

  if (level === 3) {
    riskBand = 'possible-alcohol-dependence';
    recommendedAction = `Possible alcohol dependence (${basis('20–40')}) — refer to specialist alcohol services; warn against abrupt unsupervised cessation (withdrawal/seizure risk) and assess CIWA-Ar if withdrawing.`;
  } else if (level === 2) {
    riskBand = 'higher-risk-harmful';
    recommendedAction = `Higher-risk / harmful drinking (${basis('16–19')}) — extended brief intervention, alcohol diary, liver health review (FIB-4), and consider community alcohol support.${dependenceAdvice}`;
  } else if (level === 1) {
    riskBand = 'increasing-risk-hazardous';
    recommendedAction = `Increasing-risk / hazardous drinking (${basis('8–15')}) — deliver structured brief advice (FRAMES) and review low-risk drinking guidelines.${dependenceAdvice}`;
  } else if (complete) {
    riskBand = 'low-risk-drinking';
    recommendedAction =
      'Low-risk drinking (WHO AUDIT 0–7) — reinforce low-risk habits and alcohol education.';
  }
  const firedRules = steppedUp
    ? [
        ...ev.firedRules,
        {
          id: 'R-AUD-STEPUP',
          instrument: 'who-audit',
          points: 0,
          band: riskBand,
          category: 'alcohol',
          description:
            'Next highest level of intervention: 2 or more on items 4–6, or 4 on item 9 or 10 (WHO AUDIT manual).'
        }
      ]
    : ev.firedRules;
  const score = !complete && riskBand === '' ? null : ev.totalScore;
  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules,
    flaggedIssues
  };
}
