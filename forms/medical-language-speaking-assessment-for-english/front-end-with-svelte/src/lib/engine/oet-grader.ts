import { criterionRegistry } from './rules.js';
import type {
  AssessmentData,
  CriterionScore,
  FiredRule,
  GradingResult,
  OETGrade
} from './types.js';

// The speaking grader. Pure: no clock, no storage.
//
//   linguistic total = sum of the four means of the two role-plays    0-24
//   clinical total   = sum of the five indicators                     0-15
//   raw total        = linguistic + clinical                          0-39
//   scaled score     = raw / 39 x 500, rounded                        0-500
//
// OET publishes the criteria and the grade bands, but not how raw marks become
// the 0-500 score. The straight-line conversion is this form's own.

export const RAW_MAX = 39;

/**
 * The published grade band a score falls in. OET reports in steps of ten, so a
 * score between two bands (341-349, say) takes the lower grade.
 */
export function classifyScaledScore(score: number): OETGrade {
  if (score >= 450) return 'A';
  if (score >= 350) return 'B';
  if (score >= 300) return 'C+';
  if (score >= 200) return 'C';
  if (score >= 100) return 'D';
  return 'E';
}

function scale(raw: number): number {
  return Math.round((raw / RAW_MAX) * 500);
}

/** A rating as a finite number, or null when it is not given. */
function rating(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function gradeOET(data: AssessmentData): GradingResult {
  const perCriterionScores: CriterionScore[] = [];
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  let linguisticTotal: number | null = 0;
  let clinicalTotal: number | null = 0;
  // The total if every rating still to come were the highest.
  let bestRaw = 0;

  for (const c of criterionRegistry) {
    if (c.domain === 'linguistic') {
      const rp1 = rating(data.linguisticRolePlay1?.[c.dataField]);
      const rp2 = rating(data.linguisticRolePlay2?.[c.dataField]);
      if (rp1 === null) missingItems.push(`${c.label} (role-play 1)`);
      if (rp2 === null) missingItems.push(`${c.label} (role-play 2)`);
      // One role-play cannot stand in for the other: the mean needs both.
      const mean = rp1 === null || rp2 === null ? null : (rp1 + rp2) / 2;
      bestRaw += ((rp1 ?? c.maxScore) + (rp2 ?? c.maxScore)) / 2;
      linguisticTotal = linguisticTotal === null || mean === null ? null : linguisticTotal + mean;
      perCriterionScores.push({
        id: c.id,
        domain: 'linguistic',
        label: c.label,
        maxScore: c.maxScore,
        rolePlay1Score: rp1,
        rolePlay2Score: rp2,
        meanScore: mean
      });
      if (mean !== null) {
        firedRules.push({
          id: c.id,
          category: 'Linguistic',
          description: c.label,
          score: mean
        });
      }
    } else {
      const v = rating(data.clinicalIndicators?.[c.dataField]);
      if (v === null) missingItems.push(c.label);
      bestRaw += v ?? c.maxScore;
      clinicalTotal = clinicalTotal === null || v === null ? null : clinicalTotal + v;
      perCriterionScores.push({
        id: c.id,
        domain: 'clinical',
        label: c.label,
        maxScore: c.maxScore,
        rolePlay1Score: null,
        rolePlay2Score: null,
        meanScore: v
      });
      if (v !== null) {
        firedRules.push({
          id: c.id,
          category: 'Clinical Communication',
          description: c.label,
          score: v
        });
      }
    }
  }

  const rawTotal =
    linguisticTotal === null || clinicalTotal === null ? null : linguisticTotal + clinicalTotal;
  const scaledScore = rawTotal === null ? null : scale(rawTotal);

  let grade: OETGrade;
  let provisional = false;
  if (scaledScore !== null) {
    grade = classifyScaledScore(scaledScore);
  } else {
    // A grade that can still reach the threshold is withheld. One that cannot is
    // shown now, as the best still possible.
    const best = classifyScaledScore(scale(bestRaw));
    provisional = best !== 'A' && best !== 'B';
    grade = provisional ? best : '';
  }

  return {
    linguisticTotal: linguisticTotal === null ? null : round1(linguisticTotal),
    clinicalTotal,
    rawTotal: rawTotal === null ? null : round1(rawTotal),
    scaledScore,
    grade,
    provisional,
    missingItems,
    perCriterionScores,
    firedRules
  };
}
