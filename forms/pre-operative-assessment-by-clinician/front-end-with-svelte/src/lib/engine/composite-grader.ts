import type { AsaGrade, ClinicianAssessment, CompositeRisk, GradingResult } from './types.js';
import { applyAsaRules } from './asa-rules.js';
import { applyMallampatiRules } from './mallampati-rules.js';
import { applyRcriRules } from './rcri-rules.js';
import { applyStopBangRules } from './stopbang-rules.js';
import { applyFrailtyRules, computeFriedPhenotypeScore } from './frailty-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';
import {
  ASA_ITEMS,
  FRIED_ITEMS,
  missing,
  missingItems,
  RCRI_ITEMS,
  STOPBANG_ITEMS_NEEDED
} from './completeness.js';
import { maxAsa } from './utils.js';

function computeCompositeRisk(
  asa: AsaGrade,
  mallampati: string,
  rcri: number,
  stopbang: number,
  frailty: number | null,
  friedScore: number | null,
  hasHighPriorityFlag: boolean
): CompositeRisk {
  if (
    asa === 'V' ||
    asa === 'VI' ||
    frailty === 9 ||
    friedScore === 5 ||
    (asa === 'IV' && hasHighPriorityFlag)
  ) {
    return 'critical';
  }
  if (
    asa === 'IV' ||
    asa === 'III' ||
    mallampati === 'III' ||
    mallampati === 'IV' ||
    rcri >= 2 ||
    stopbang >= 5 ||
    (frailty !== null && frailty >= 5) ||
    (friedScore !== null && friedScore >= 3)
  ) {
    return 'high';
  }
  if (
    asa === 'II' ||
    mallampati === 'II' ||
    rcri === 1 ||
    (stopbang >= 3 && stopbang <= 4) ||
    (frailty !== null && frailty >= 4) ||
    (friedScore !== null && friedScore >= 1)
  ) {
    return 'moderate';
  }
  return 'low';
}

export function calculateASA(data: ClinicianAssessment): GradingResult {
  const asaFired = applyAsaRules(data);
  const answeredAsaGrade: AsaGrade = asaFired.reduce<AsaGrade>(
    (acc, r) => maxAsa(acc, r.grade as AsaGrade),
    'I'
  );

  const mallampatiFired = applyMallampatiRules(data);
  const { score: rcriPoints, firedRules: rcriFired } = applyRcriRules(data);
  const { score: stopbangPoints, firedRules: stopbangFired } = applyStopBangRules(data);
  const frailtyFired = applyFrailtyRules(data);
  const { score: friedPhenotypeScore, category: friedFrailtyCategory } =
    computeFriedPhenotypeScore(data);
  const additionalFlags = detectAdditionalFlags(data);

  const hasHighFlag = additionalFlags.some((f) => f.priority === 'high');
  const answeredRisk = computeCompositeRisk(
    answeredAsaGrade,
    data.airway.mallampatiClass || '',
    rcriPoints,
    stopbangPoints,
    data.functionalCapacity.clinicalFrailtyScale,
    friedPhenotypeScore,
    hasHighFlag
  );

  const asaEmergencySuffix: 'E' | '' =
    data.surgery.urgency === 'emergency' || data.surgery.urgency === 'immediate' ? 'E' : '';

  // The answers so far give the least severe result still possible. When that is
  // the reassuring one, it is withheld until every scored item is answered;
  // when it is already raised, it is shown as "at least".
  const asaIncomplete = missing(data, ASA_ITEMS).length > 0;
  const rcriIncomplete = missing(data, RCRI_ITEMS).length > 0;
  const stopbangIncomplete = missing(data, STOPBANG_ITEMS_NEEDED).length > 0;
  const unanswered = missingItems(data);

  const computedAsaGrade = asaIncomplete && answeredAsaGrade === 'I' ? '' : answeredAsaGrade;
  const rcriScore = rcriIncomplete && rcriPoints === 0 ? null : rcriPoints;
  // STOP-BANG 0-2 is the low-risk band.
  const stopbangScore = stopbangIncomplete && stopbangPoints <= 2 ? null : stopbangPoints;
  const compositeRisk = unanswered.length > 0 && answeredRisk === 'low' ? '' : answeredRisk;

  return {
    computedAsaGrade,
    finalAsaGrade: data.summary.finalAsaGrade || computedAsaGrade,
    asaEmergencySuffix,
    overrideReason: data.summary.overrideReason,
    mallampatiClass: data.airway.mallampatiClass,
    rcriScore,
    stopbangScore,
    frailtyScale: data.functionalCapacity.clinicalFrailtyScale,
    friedPhenotypeScore,
    friedFrailtyCategory,
    compositeRisk,
    firedRules: [...asaFired, ...mallampatiFired, ...rcriFired, ...stopbangFired, ...frailtyFired],
    additionalFlags,
    missingItems: unanswered,
    provisional: {
      asa: asaIncomplete && computedAsaGrade !== '' && computedAsaGrade !== 'V',
      rcri: rcriIncomplete && rcriScore !== null,
      stopbang: stopbangIncomplete && stopbangScore !== null,
      fried: friedPhenotypeScore !== null && missing(data, FRIED_ITEMS).length > 0,
      compositeRisk: unanswered.length > 0 && compositeRisk !== '' && compositeRisk !== 'critical'
    }
  };
}
