// calculateHealthScreening() — the single public entry point.
//
// Composes the PAR-Q+ screen, the AUDIT-C alcohol screen, the symptom review,
// and family/medical history into a composite risk band by max-grade: the
// worst finding wins. Safety flags are computed independently and are never
// suppressed by an assessor override. See spec/index.md §3 for the full
// rule table and doc/parq-plus-and-auditc.md for the rule IDs.

import {
  computeAuditCBand,
  computeAuditCScore,
  computeMinimumAuditCScore,
  evaluateAuditC,
  missingAuditCItems
} from './audit-c-rules';
import { detectFlags } from './flagged-issues';
import { computeParqPlusClearance, evaluateParqPlus, parqItems } from './parq-rules';
import type {
  AdditionalFlag,
  FiredRule,
  GradingResult,
  HealthScreeningQuestionnaire,
  Recommendation,
  RiskBand
} from './types';
import { ageInYears, num, round1, rule } from './utils';

/** Body mass index from height and weight, or null when either is missing. */
export function computeBodyMassIndex(data: HealthScreeningQuestionnaire): number | null {
  const heightCm = num(data.vitals.heightAsCm);
  const weightKg = num(data.vitals.weightAsKg);
  if (heightCm === null || weightKg === null || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return round1(weightKg / (heightM * heightM));
}

const RISK_BAND_RANK: Record<Exclude<RiskBand, ''>, number> = {
  low: 0,
  moderate: 1,
  high: 2,
  'refer-urgently': 3
};

function worst(a: RiskBand, b: RiskBand): RiskBand {
  if (!a) return b;
  if (!b) return a;
  return RISK_BAND_RANK[a as Exclude<RiskBand, ''>] >= RISK_BAND_RANK[b as Exclude<RiskBand, ''>]
    ? a
    : b;
}

/** The number of chronic conditions answered yes. */
function chronicConditionCount(data: HealthScreeningQuestionnaire): number {
  const h = data.medicalHistory;
  return [
    h.conditionDiabetes,
    h.conditionHypertension,
    h.conditionAsthma,
    h.conditionCopd,
    h.conditionHeartDisease,
    h.conditionKidneyDisease,
    h.conditionThyroid
  ].filter((v) => v === 'yes').length;
}

/**
 * The answers still missing before the band can be low, in words. PAR-Q+ needs no more
 * answers once one is yes. Family history can raise the band only together with a
 * chronic condition.
 */
export function missingRiskAnswers(data: HealthScreeningQuestionnaire): string[] {
  const missing: string[] = [];
  const need = (value: string, label: string) => {
    if (value === '') missing.push(label);
  };
  need(data.context.assessmentDate, 'assessment date');
  need(data.patient.birthDate, 'date of birth');
  if (computeParqPlusClearance(data) !== 'further-assessment-required') {
    parqItems(data).forEach((v, i) => need(v, `PAR-Q+ question ${i + 1}`));
  }
  missing.push(...missingAuditCItems(data));
  const h = data.medicalHistory;
  need(h.conditionDiabetes, 'diabetes');
  need(h.conditionHypertension, 'hypertension');
  need(h.conditionAsthma, 'asthma');
  need(h.conditionCopd, 'COPD');
  need(h.conditionHeartDisease, 'heart disease');
  need(h.conditionKidneyDisease, 'kidney disease');
  need(h.conditionThyroid, 'thyroid disease');
  if (chronicConditionCount(data) > 0) {
    need(data.familyHistory.familyHistoryPrematureCardiacEvent, 'family history of cardiac events');
  }
  const s = data.symptoms;
  need(s.symptomUnexplainedChestPain, 'chest pain');
  need(s.symptomDizzySpellsOrFainting, 'dizziness or fainting');
  need(s.symptomPersistentCoughOver3Weeks, 'persistent cough');
  need(s.symptomUnexplainedWeightLoss, 'weight loss');
  need(s.symptomJointPainRestrictingMovement, 'joint pain');
  need(s.symptomShortnessOfBreathOnExertion, 'breathlessness');
  need(s.symptomPalpitations, 'palpitations');
  return missing;
}

/** Composite risk band by max-grade across every domain. See spec/index.md §3.3. */
export function computeRiskBand(
  data: HealthScreeningQuestionnaire,
  parqPlusClearance: ReturnType<typeof computeParqPlusClearance>,
  auditCBand: ReturnType<typeof computeAuditCBand>
): { band: RiskBand; rules: FiredRule[] } {
  const s = data.symptoms;
  const fired: FiredRule[] = [];
  let band: RiskBand = 'low';

  if (s.symptomUnexplainedChestPain === 'yes' || s.symptomDizzySpellsOrFainting === 'yes') {
    band = worst(band, 'refer-urgently');
    fired.push(
      rule(
        'R-COMPOSITE-URGENT',
        'composite',
        'symptom review',
        null,
        'refer-urgently',
        'refer-urgently',
        'Unexplained chest pain or fainting/loss-of-consciousness reported — same-day medical attention needed.'
      )
    );
  }

  const otherRedFlags = [
    s.symptomPersistentCoughOver3Weeks,
    s.symptomUnexplainedWeightLoss,
    s.symptomJointPainRestrictingMovement,
    s.symptomShortnessOfBreathOnExertion,
    s.symptomPalpitations
  ];
  if (otherRedFlags.some((v) => v === 'yes')) {
    band = worst(band, 'high');
    fired.push(
      rule(
        'R-COMPOSITE-HIGH-SYMPTOM',
        'composite',
        'symptom review',
        null,
        'high',
        'high',
        'A red-flag symptom from the step 7 review is present.'
      )
    );
  }

  if (auditCBand === 'higher-risk') {
    band = worst(band, 'high');
    fired.push(
      rule(
        'R-COMPOSITE-HIGH-AUDITC',
        'composite',
        'AUDIT-C',
        null,
        'high',
        'high',
        'AUDIT-C is higher-risk.'
      )
    );
  }

  const conditionCount = chronicConditionCount(data);

  if (data.familyHistory.familyHistoryPrematureCardiacEvent === 'yes' && conditionCount > 0) {
    band = worst(band, 'high');
    fired.push(
      rule(
        'R-COMPOSITE-HIGH-FAMILY',
        'composite',
        'family history',
        null,
        'high',
        'high',
        'Family history of a premature cardiac event combined with a current chronic condition.'
      )
    );
  }

  if (parqPlusClearance === 'further-assessment-required') {
    band = worst(band, 'moderate');
    fired.push(
      rule(
        'R-COMPOSITE-MODERATE-PARQ',
        'composite',
        'PAR-Q+',
        null,
        'moderate',
        'moderate',
        'PAR-Q+ requires further assessment.'
      )
    );
  }

  if (auditCBand === 'increasing-risk') {
    band = worst(band, 'moderate');
    fired.push(
      rule(
        'R-COMPOSITE-MODERATE-AUDITC',
        'composite',
        'AUDIT-C',
        null,
        'moderate',
        'moderate',
        'AUDIT-C is increasing-risk.'
      )
    );
  }

  if (conditionCount > 0 && !otherRedFlags.some((v) => v === 'yes')) {
    band = worst(band, 'moderate');
    fired.push(
      rule(
        'R-COMPOSITE-MODERATE-CONDITION',
        'composite',
        'medical history',
        conditionCount,
        'moderate',
        'moderate',
        conditionCount === 1
          ? 'A single chronic condition is present without a red-flag symptom.'
          : `${conditionCount} chronic conditions are present without a red-flag symptom.`
      )
    );
  }

  if (fired.length === 0 && missingRiskAnswers(data).length > 0) {
    return { band: '', rules: [] };
  }

  if (fired.length === 0) {
    fired.push(
      rule(
        'R-COMPOSITE-LOW',
        'composite',
        'overall',
        null,
        'low',
        'low',
        'No risk-raising finding identified.'
      )
    );
  }

  return { band, rules: fired };
}

const RECOMMENDATION_BY_BAND: Record<Exclude<RiskBand, ''>, Recommendation> = {
  low: 'clear-to-proceed',
  moderate: 'routine-review',
  high: 'gp-review-required',
  'refer-urgently': 'refer-urgently'
};

/** The single public entry point: grade a health screening questionnaire. */
export function calculateHealthScreening(data: HealthScreeningQuestionnaire): GradingResult {
  const age = ageInYears(data.patient.birthDate, data.context.assessmentDate);
  const isPaediatric = age !== null && age < 16;

  const parqPlusClearance = computeParqPlusClearance(data);
  const auditCScore = computeAuditCScore(data);
  const minimumAuditCScore = computeMinimumAuditCScore(data);
  const auditCBand = computeAuditCBand(data);
  const bodyMassIndex = computeBodyMassIndex(data);

  const { band: computedBand, rules: compositeRules } = computeRiskBand(
    data,
    parqPlusClearance,
    auditCBand
  );
  const computedRiskBand: RiskBand = isPaediatric ? '' : computedBand;
  const missing = isPaediatric ? [] : missingRiskAnswers(data);
  // A missing answer can only raise the band, so a raised band already stands.
  const provisional =
    missing.length > 0 && (computedRiskBand === 'moderate' || computedRiskBand === 'high');
  const computedRecommendation: Recommendation = isPaediatric
    ? 'paediatric-pathway'
    : computedBand
      ? RECOMMENDATION_BY_BAND[computedBand]
      : '';

  const overrideRiskBand = data.summary.overrideRiskBand;
  const finalRiskBand: RiskBand = overrideRiskBand || computedRiskBand;
  const finalRecommendation: Recommendation =
    finalRiskBand && finalRiskBand !== computedRiskBand
      ? (RECOMMENDATION_BY_BAND[finalRiskBand as Exclude<RiskBand, ''>] ?? computedRecommendation)
      : computedRecommendation;

  const firedRules: FiredRule[] = [
    ...evaluateParqPlus(data),
    ...evaluateAuditC(data),
    ...compositeRules
  ];

  const flags: AdditionalFlag[] = detectFlags(data, {
    parqPlusClearance,
    auditCScore,
    minimumAuditCScore,
    auditCBand,
    age,
    missing
  });

  return {
    parqPlusClearance,
    bodyMassIndex,
    auditCScore,
    minimumAuditCScore,
    auditCBand,
    provisional,
    computedRiskBand,
    finalRiskBand,
    computedRecommendation,
    finalRecommendation,
    overrideReason: data.summary.overrideReason,
    isPaediatric,
    firedRules,
    flags
  };
}

/** Display labels for the risk band, for the dashboard and the report. */
export const RISK_BAND_LABELS: Record<Exclude<RiskBand, ''>, string> = {
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
  'refer-urgently': 'Refer urgently'
};

/** Display labels for the referral recommendation. */
export const RECOMMENDATION_LABELS: Record<Exclude<Recommendation, ''>, string> = {
  'clear-to-proceed': 'Clear to proceed',
  'routine-review': 'Routine review',
  'gp-review-required': 'GP review required',
  'refer-urgently': 'Refer urgently — same-day medical attention',
  'paediatric-pathway': 'Redirect to paediatric pathway'
};

/** Display labels for the PAR-Q+ clearance status. */
export const PARQ_CLEARANCE_LABELS: Record<
  Exclude<ReturnType<typeof computeParqPlusClearance>, ''>,
  string
> = {
  cleared: 'No positive answer (adapted PAR-Q+)',
  'further-assessment-required': 'Further assessment required'
};

/** Display labels for the AUDIT-C band. */
export const AUDIT_C_BAND_LABELS: Record<
  Exclude<ReturnType<typeof computeAuditCBand>, ''>,
  string
> = {
  low: 'Low',
  'increasing-risk': 'Increasing risk',
  'higher-risk': 'Higher risk'
};

/** Risk band as shown, marked "at least" while a missing answer could raise it. */
export function riskBandDisplay(result: GradingResult, band: RiskBand): string {
  if (result.isPaediatric) return 'Not scored — paediatric';
  if (!band) return 'Incomplete';
  const atLeast = result.provisional && band === result.computedRiskBand ? 'At least: ' : '';
  return atLeast + RISK_BAND_LABELS[band];
}

/** Recommendation as shown; withheld while the risk band is. */
export function recommendationDisplay(recommendation: Recommendation): string {
  return recommendation ? RECOMMENDATION_LABELS[recommendation] : 'Incomplete';
}

/** AUDIT-C score and band as shown. */
export function auditCDisplay(result: GradingResult): string {
  if (result.minimumAuditCScore === null) return 'Not completed';
  const atLeast = result.auditCScore === null ? 'at least ' : '';
  const band = result.auditCBand ? AUDIT_C_BAND_LABELS[result.auditCBand] : 'Incomplete';
  return `${atLeast}${result.minimumAuditCScore} / 12 — ${band}`;
}
