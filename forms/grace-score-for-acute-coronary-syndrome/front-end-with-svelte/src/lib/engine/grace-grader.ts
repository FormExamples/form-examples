import type { AssessmentData, FiredContributor, GradingResult, RiskBand } from './types';
import {
  AGE_BANDS,
  CARDIAC_ARREST_POINTS,
  CREATININE_BANDS,
  ELEVATED_ENZYMES_POINTS,
  HEART_RATE_BANDS,
  IN_HOSPITAL_THRESHOLDS,
  KILLIP_POINTS,
  SBP_BANDS,
  ST_DEVIATION_POINTS
} from './grace-rules';
import {
  bandForTotal,
  bandLookup,
  invasiveStrategyText,
  missingGraceVariables,
  normaliseCreatinine
} from './utils';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Pure function: compute the full GRACE grade for the supplied assessment data.
 *
 * Algorithm (spec §4) — map each of the eight admission variables through its
 * weighted, banded point lookup (see `grace-rules.ts`), sum the points into the
 * GRACE total, and read that total against the in-hospital mortality limits
 * (108 / 140), which also set the risk category and the timing of angiography:
 *
 *   creatinine_mgdl  = umol/L ? value / 88.4 : value
 *   agePoints        = bandLookup(ageYears,        AGE_BANDS)
 *   heartRatePoints  = bandLookup(heartRate,       HEART_RATE_BANDS)
 *   sbpPoints        = bandLookup(systolicBP,      SBP_BANDS)          // inverse table
 *   creatininePoints = bandLookup(creatinine_mgdl, CREATININE_BANDS)
 *   killipPoints     = KILLIP_POINTS[killipClass]
 *   arrestPoints     = cardiacArrestAtAdmission == 'yes' ? 39 : 0
 *   stPoints         = stSegmentDeviation      == 'yes' ? 28 : 0
 *   enzymePoints     = elevatedCardiacEnzymes  == 'yes' ? 14 : 0
 *   gracePoints = sum of the above
 *   inHospitalMortalityBand = bandForTotal(gracePoints, {108, 140})
 *   riskCategory = inHospitalMortalityBand
 *
 * An unanswered variable counts at the fewest points it can add, which gives the
 * least severe result still possible. If that is already Intermediate or High the
 * category is shown as "at least"; if it is Low the category is withheld ('').
 * The total is final, and not null, only when all eight variables are answered.
 */
export function calculateGraceGrade(data: AssessmentData): GradingResult {
  const ageYears = data.identification.ageYears;
  const heartRate = data.haemodynamics.heartRate;
  const systolicBP = data.haemodynamics.systolicBloodPressure;
  const creatinineMgdl = normaliseCreatinine(
    data.renal.serumCreatinine,
    data.renal.serumCreatinineUnit
  );
  const killipClass = data.heartFailure.killipClass;
  const arrest = data.highRiskFeatures.cardiacArrestAtAdmission;
  const stDeviation = data.highRiskFeatures.stSegmentDeviation;
  const enzymes = data.highRiskFeatures.elevatedCardiacEnzymes;

  const age = bandLookup(ageYears, AGE_BANDS);
  const hr = bandLookup(heartRate, HEART_RATE_BANDS);
  const sbp = bandLookup(systolicBP, SBP_BANDS);
  const creat = bandLookup(creatinineMgdl, CREATININE_BANDS);

  const agePoints = age.points;
  const heartRatePoints = hr.points;
  const sbpPoints = sbp.points;
  const creatininePoints = creat.points;
  const killipPoints = killipClass === '' ? 0 : KILLIP_POINTS[killipClass];
  const arrestPoints = arrest === 'yes' ? CARDIAC_ARREST_POINTS : 0;
  const stPoints = stDeviation === 'yes' ? ST_DEVIATION_POINTS : 0;
  const enzymePoints = enzymes === 'yes' ? ELEVATED_ENZYMES_POINTS : 0;

  const complete = missingGraceVariables(data).length === 0;
  // Every creatinine band scores at least 1 point; the other variables can score 0.
  const minimumScore =
    agePoints +
    heartRatePoints +
    sbpPoints +
    creatininePoints +
    killipPoints +
    arrestPoints +
    stPoints +
    enzymePoints +
    (creatinineMgdl === null ? CREATININE_BANDS[0].points : 0);

  const minimumBand = bandForTotal(minimumScore, IN_HOSPITAL_THRESHOLDS);
  /** The published mortality band for the points */
  const inHospitalMortalityBand: RiskBand = !complete && minimumBand === 'low' ? '' : minimumBand;
  // Cardiac arrest, heart failure or shock is never reported as low risk: the management advice
  // follows the risk category, not the points alone.
  const systolic = data.haemodynamics.systolicBloodPressure;
  const unstable =
    data.highRiskFeatures.cardiacArrestAtAdmission === 'yes' ||
    ['II', 'III', 'IV'].includes(killipClass) ||
    (systolic !== null && systolic < 90);
  const riskCategory: RiskBand =
    unstable && minimumBand === 'low' ? 'intermediate' : inHospitalMortalityBand;
  const provisional = !complete && riskCategory !== '';
  const gracePoints = complete ? minimumScore : null;
  const invasiveStrategy =
    invasiveStrategyText(riskCategory) +
    (provisional && riskCategory === 'intermediate'
      ? ' Provisional: the variables not yet recorded may raise the risk category.'
      : '');

  // Per-variable audit rows (mirror the grade_rule table). Only variables that
  // contribute points, or the yes/no contributors when present, are recorded.
  const firedContributors: FiredContributor[] = [
    {
      id: 'R-AGE-01',
      variable: 'age',
      points: agePoints,
      category: 'grace-variable',
      description: `Age band ${age.label} years`
    },
    {
      id: 'R-HEART-RATE-01',
      variable: 'heart-rate',
      points: heartRatePoints,
      category: 'grace-variable',
      description: `Heart rate band ${hr.label} beats/min`
    },
    {
      id: 'R-SYSTOLIC-BLOOD-PRESSURE-01',
      variable: 'systolic-blood-pressure',
      points: sbpPoints,
      category: 'grace-variable',
      description: `Systolic BP band ${sbp.label} mmHg (inverse weight)`
    },
    {
      id: 'R-CREATININE-01',
      variable: 'creatinine',
      points: creatininePoints,
      category: 'grace-variable',
      description: `Serum creatinine band ${creat.label} mg/dL`
    },
    {
      id: 'R-KILLIP-01',
      variable: 'killip',
      points: killipPoints,
      category: 'grace-variable',
      description: `Killip class ${killipClass || 'not recorded'}`
    }
  ];
  if (arrestPoints > 0) {
    firedContributors.push({
      id: 'R-CARDIAC-ARREST-01',
      variable: 'cardiac-arrest',
      points: arrestPoints,
      category: 'grace-variable',
      description: 'Cardiac arrest at admission'
    });
  }
  if (stPoints > 0) {
    firedContributors.push({
      id: 'R-ST-DEVIATION-01',
      variable: 'st-deviation',
      points: stPoints,
      category: 'grace-variable',
      description: 'ST-segment deviation on admission ECG'
    });
  }
  if (enzymePoints > 0) {
    firedContributors.push({
      id: 'R-ELEVATED-ENZYMES-01',
      variable: 'elevated-enzymes',
      points: enzymePoints,
      category: 'grace-variable',
      description: 'Elevated cardiac enzymes / troponin'
    });
  }

  // Record the derived risk-category decision as a `band` audit row.
  const raised = unstable && minimumBand === 'low';
  const bandDescription = raised
    ? `GRACE ${complete ? '' : 'at least '}${minimumScore} — risk category ${complete ? '' : 'at least '}intermediate (cardiac arrest, heart failure or shock)`
    : complete
      ? `GRACE ${gracePoints} — in-hospital mortality risk ${riskCategory}`
      : provisional
        ? `GRACE at least ${minimumScore} — in-hospital mortality risk ${riskCategory === 'high' ? 'high' : `at least ${riskCategory}`}`
        : 'GRACE incomplete — risk category withheld until every variable is recorded';
  firedContributors.push({
    id: 'R-BAND-01',
    variable: 'band',
    points: 0,
    category: 'risk-band',
    description: bandDescription
  });

  return {
    agePoints,
    heartRatePoints,
    sbpPoints,
    creatininePoints,
    killipPoints,
    arrestPoints,
    stPoints,
    enzymePoints,
    gracePoints,
    minimumScore,
    complete,
    provisional,
    inHospitalMortalityBand,
    riskCategory,
    invasiveStrategy,
    firedContributors,
    flaggedIssues: detectFlaggedIssues(data, riskCategory),
    timestamp: new Date().toISOString()
  };
}
