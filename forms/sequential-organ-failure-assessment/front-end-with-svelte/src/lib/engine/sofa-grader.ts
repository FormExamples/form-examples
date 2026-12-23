import type { AssessmentData, FiredRule, GradingResult, MortalityBand, SubScores } from './types';
import { SYSTEMS, systemScorers } from './sofa-rules';
import { detectFlaggedIssues } from './flagged-issues';
import { bandText, deltaText, totalText } from './result-text';

/**
 * Band the total SOFA score into a mortality-risk band (spec §4):
 * 0-6 low, 7-9 moderate, 10-12 high, 13-14 veryHigh, 15-24 extreme.
 */
export function deriveMortalityBand(total: number): MortalityBand {
  if (total >= 15) return 'extreme';
  if (total >= 13) return 'veryHigh';
  if (total >= 10) return 'high';
  if (total >= 7) return 'moderate';
  return 'low';
}

/**
 * Pure function: compute the full SOFA grade for the supplied assessment data.
 *
 * Algorithm (spec §4):
 *   subScores[system] = systemScorers[system](data).score   // 0..4 or null
 *   baseline    = baselineSofaTotal, or 0 when none is recorded (Sepsis-3)
 *   sum         = sum of non-null sub-scores; a minimum while inputs are missing
 *   deltaSofa   = sum - baseline; withheld while incomplete and below 2
 *   mortalityBand = band of the sum; withheld while incomplete and still low
 *   totalSofa   = sum; withheld while incomplete and both of those are withheld
 *   sepsis3     = suspected infection AND deltaSofa >= 2; null when not yet known
 *
 * Missing inputs can only raise the sum, so a raised result stands as "at
 * least" and a reassuring one is withheld as null or ''.
 */
export function calculateSofaGrade(data: AssessmentData): GradingResult {
  const subScores: SubScores = {
    respiration: null,
    coagulation: null,
    liver: null,
    cardiovascular: null,
    cns: null,
    renal: null
  };
  const firedRules: FiredRule[] = [];

  let sum = 0;
  const missingItems: string[] = [];

  for (const system of SYSTEMS) {
    let result;
    try {
      result = systemScorers[system](data);
    } catch (e) {
      console.warn(`SOFA scorer ${system} failed:`, e);
      result = {
        score: null,
        ruleId: `R-${system.toUpperCase()}-ERR`,
        category: 'threshold-band',
        description: 'Scorer error.',
        missing: [`${system} (scorer error)`]
      };
    }
    subScores[system] = result.score;
    sum += result.score ?? 0;
    missingItems.push(...result.missing);
    firedRules.push({
      id: result.ruleId,
      parameter: system,
      points: result.score,
      category: result.category,
      description: result.description
    });
  }

  const complete = missingItems.length === 0;

  const recordedBaseline = data.baseline.baselineSofaTotal;
  const baselineAssumed = recordedBaseline === null || Number.isNaN(recordedBaseline);
  const delta = sum - (baselineAssumed ? 0 : (recordedBaseline as number));
  const deltaSofa = complete || delta >= 2 ? delta : null;

  const band = deriveMortalityBand(sum);
  const mortalityBand: MortalityBand | '' = complete || band !== 'low' ? band : '';
  const totalSofa = complete || deltaSofa !== null || mortalityBand !== '' ? sum : null;

  // Sepsis-3 needs both an infection and a rise of 2 or more, so one clear "no"
  // rules it out; otherwise both must be known.
  const infection = data.baseline.suspectedInfection;
  let sepsis3: boolean | null = null;
  if (infection === 'no' || (complete && delta < 2)) sepsis3 = false;
  else if (infection === 'yes' && delta >= 2) sepsis3 = true;

  // Derivation audit rows, mirroring the grade_rule table's parameter enum.
  firedRules.push({
    id: 'R-TOTAL-01',
    parameter: 'total',
    points: null,
    category: 'total-score',
    description: `Total SOFA: ${totalText({ totalSofa, complete })}.`
  });
  if (deltaSofa !== null) {
    firedRules.push({
      id: 'R-DELTA-01',
      parameter: 'delta',
      points: null,
      category: 'delta-sofa',
      description: `Delta-SOFA: ${deltaText({ deltaSofa, complete, baselineAssumed }, recordedBaseline)}.`
    });
  }
  firedRules.push({
    id: 'R-BAND-01',
    parameter: 'band',
    points: null,
    category: 'mortality-band',
    description: `Mortality-risk band: ${bandText({ mortalityBand, complete })}.`
  });
  if (sepsis3) {
    firedRules.push({
      id: 'R-SEPSIS-01',
      parameter: 'sepsis',
      points: null,
      category: 'sepsis-criterion',
      description: 'Suspected infection with delta-SOFA >= 2 — meets the Sepsis-3 criterion.'
    });
  }

  const grade = {
    subScores,
    totalSofa,
    complete,
    missingItems,
    deltaSofa,
    baselineAssumed,
    mortalityBand,
    sepsis3
  };
  const flaggedIssues = detectFlaggedIssues(data, grade);

  return {
    ...grade,
    firedRules,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}
