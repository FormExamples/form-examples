// Bhutani bilirubin nomogram classifier. Pure functions: two independent
// lookups against the reference data in `bhutani-rules.ts` (spec §4).
//
//   (a) Zone (prediction): place the TSB between the 40th, 75th and 95th
//       percentile tracks at the age in hours. The nomogram covers 12 to 148
//       hours and babies born at 35 weeks or more; outside that, no zone.
//   (b) Treatment thresholds: compare the TSB with the NICE CG98 phototherapy and
//       exchange lines for the baby's gestational age and age in hours.
//
// Age, TSB and gestational age are all needed. While one is missing, no
// reassuring result is given. A result that is already raised is still shown: the
// TSB is compared with the highest line the baby could have, so "at or above"
// is certain whatever the missing input turns out to be.

import type {
  AssessmentData,
  FiredRiskFactor,
  FiredRule,
  GradingResult,
  PercentileBand,
  RiskZone
} from './types';
import {
  NICE_MAX_HOURS,
  NICE_MIN_WEEKS,
  NICE_PLATEAU_HOURS,
  NOMOGRAM_MAX_HOURS,
  NOMOGRAM_MIN_HOURS,
  NOMOGRAM_MIN_WEEKS,
  RISK_FACTOR_LABELS,
  gestationBand,
  percentileTracks,
  roundOne,
  thresholds
} from './bhutani-rules';
import { detectFlaggedIssues } from './flagged-issues';
import { gestationBandLabel } from './result-text';

/** Collect the risk factors that are set to 'yes'. */
export function collectRiskFactors(data: AssessmentData): FiredRiskFactor[] {
  const answers = data.riskFactors as unknown as Record<string, string>;
  return Object.keys(RISK_FACTOR_LABELS)
    .filter((key) => answers[key] === 'yes')
    .map((key) => ({ id: key, label: RISK_FACTOR_LABELS[key] }));
}

/** A recorded number, or null when it is unanswered. */
function recorded(value: number | null): number | null {
  return value === null || value === undefined || Number.isNaN(value) ? null : value;
}

/** Classify an assessment. */
export function gradeBhutani(data: AssessmentData): GradingResult {
  const age = recorded(data.measurement.ageHours);
  const tsb = recorded(data.measurement.totalSerumBilirubinUmolL);
  const weeks = recorded(data.identification.gestationalAgeWeeks);
  const band = gestationBand(weeks);

  const missingItems: string[] = [];
  if (age === null) missingItems.push('age at measurement (hours)');
  if (tsb === null) missingItems.push('total serum bilirubin (µmol/L)');
  if (weeks === null) missingItems.push('gestational age (weeks)');

  const firedRules: FiredRule[] = [];

  // ─── (a) Zone lookup ───────────────────────────────────────────
  const outOfRange = age !== null && (age < NOMOGRAM_MIN_HOURS || age > NOMOGRAM_MAX_HOURS);
  const covered = age !== null && !outOfRange && (weeks === null || weeks >= NOMOGRAM_MIN_WEEKS);
  const tracks = covered ? percentileTracks(age) : null;

  let riskZone: RiskZone = null;
  let percentileBand: PercentileBand = null;
  if (tracks && tsb !== null) {
    if (tsb >= tracks.p95) {
      riskZone = 'high';
      percentileBand = '>=95';
    } else if (tsb >= tracks.p75) {
      riskZone = 'high-intermediate';
      percentileBand = '75-95';
    } else if (weeks !== null) {
      riskZone = tsb >= tracks.p40 ? 'low-intermediate' : 'low';
      percentileBand = tsb >= tracks.p40 ? '40-75' : '<40';
    }
  }
  if (tracks && riskZone !== null) {
    firedRules.push({
      id: `R-ZONE-${riskZone.toUpperCase()}-01`,
      category: 'zone-lookup',
      description:
        `TSB ${roundOne(tsb)} µmol/L at ${roundOne(age)} h vs tracks ` +
        `p40=${roundOne(tracks.p40)}, p75=${roundOne(tracks.p75)}, p95=${roundOne(tracks.p95)} µmol/L → ` +
        `${riskZone} zone (${percentileBand} percentile)`
    });
  }

  // ─── (b) Threshold comparison ──────────────────────────────────
  const invalidAge = age !== null && (age < 0 || age >= NICE_MAX_HOURS);
  const lineIsKnown = age !== null && !invalidAge && band !== '' && band !== 'under23';
  const line = thresholds(
    band === '' ? 'term' : band === 'under23' ? String(NICE_MIN_WEEKS) : band,
    age === null || invalidAge ? NICE_PLATEAU_HOURS : age
  );

  let phototherapyThreshold: number | null = null;
  let exchangeThreshold: number | null = null;
  let abovePhototherapy: boolean | null = null;
  let aboveExchange: boolean | null = null;

  if (lineIsKnown || (tsb !== null && tsb >= line.phototherapy)) {
    phototherapyThreshold = roundOne(line.phototherapy);
    if (tsb !== null) {
      abovePhototherapy = tsb >= line.phototherapy;
      firedRules.push({
        id: 'R-PHOTOTHERAPY-THRESHOLD-01',
        category: 'phototherapy-threshold',
        description: thresholdRule('Phototherapy', phototherapyThreshold, abovePhototherapy)
      });
    }
  }
  if (lineIsKnown || (tsb !== null && tsb >= line.exchange)) {
    exchangeThreshold = roundOne(line.exchange);
    if (tsb !== null) {
      aboveExchange = tsb >= line.exchange;
      firedRules.push({
        id: 'R-EXCHANGE-THRESHOLD-01',
        category: 'exchange-threshold',
        description: thresholdRule('Exchange-transfusion', exchangeThreshold, aboveExchange)
      });
    }
  }

  function thresholdRule(name: string, value: number | null, above: boolean): string {
    const where = lineIsKnown
      ? `threshold (gestation ${gestationBandLabel(band)}) at ${roundOne(age)} h`
      : 'highest possible threshold';
    return `${name} ${where} = ${value} µmol/L → TSB is ${above ? 'at or above' : 'below'} threshold`;
  }

  const result: GradingResult = {
    ageHours: roundOne(age),
    riskZone,
    percentileBand,
    p40: tracks ? roundOne(tracks.p40) : null,
    p75: tracks ? roundOne(tracks.p75) : null,
    p95: tracks ? roundOne(tracks.p95) : null,
    gestationBand: band,
    phototherapyThreshold,
    exchangeThreshold,
    abovePhototherapy,
    aboveExchange,
    outOfRange,
    missingItems,
    provisional: !lineIsKnown && abovePhototherapy === true,
    firedRiskFactors: collectRiskFactors(data),
    firedRules,
    flaggedIssues: [],
    timestamp: new Date().toISOString()
  };
  result.flaggedIssues = detectFlaggedIssues(data, result);
  return result;
}
