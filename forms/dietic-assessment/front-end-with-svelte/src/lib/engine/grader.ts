// Composite grader for the Dietetic Assessment.
//
// Composes the MUST rules, the GLIM / SARC-F / SCOFF / refeeding rules, and
// the safety flags into a single pure, deterministic grading result. The
// public entry point is `calculateNutritionRisk(data)`. The output shape and
// the rule / flag IDs are identical across every front-end and the back-end.
//
// Algorithm: max-grade. The worst band across every instrument sets the
// composite risk, so a single critical finding cannot be averaged away.

import { detectFlags } from './flagged-issues';
import { scoreGlim, scoreRefeedingRisk, scoreSarcf, scoreScoff } from './glim-rules';
import type { GlimResult, RefeedingResult } from './glim-rules';
import { scoreMust, type MustResult } from './must-rules';
import type {
  CompositeRisk,
  DieticAssessment,
  FiredRule,
  GradingResult,
  MustRisk,
  Recommendation
} from './types';
import { ageInYears, num, rule } from './utils';

export const RISK_ORDER: CompositeRisk[] = ['low', 'moderate', 'high', 'critical'];

/** Return whichever of two composite bands is worse. */
export function worse(a: CompositeRisk, b: CompositeRisk): CompositeRisk {
  return RISK_ORDER.indexOf(b) > RISK_ORDER.indexOf(a) ? b : a;
}

/** Map a MUST risk category onto its composite contribution. */
export function mustContribution(mustRisk: MustRisk): CompositeRisk {
  if (mustRisk === 'high') return 'high';
  if (mustRisk === 'medium') return 'moderate';
  return 'low';
}

/**
 * Derive the overall recommendation from the composite risk, following the
 * BAPEN MUST management pathway with an urgent tier for critical findings.
 */
export function deriveRecommendation(compositeRisk: CompositeRisk): Recommendation {
  switch (compositeRisk) {
    case 'critical':
      return 'urgent-referral';
    case 'high':
      return 'dietetic-treatment-plan';
    case 'moderate':
      return 'observe-and-rescreen';
    case 'low':
      return 'routine-care';
    default:
      return '';
  }
}

/** The answers still missing before a low composite risk can be reported, in words. */
export function missingInputs(
  data: DieticAssessment,
  must: MustResult,
  glim: Pick<GlimResult, 'diagnosis'>,
  refeeding: Pick<RefeedingResult, 'risk'>,
  age: number | null
): string[] {
  const missing: string[] = [];
  const need = (label: string, unanswered: boolean) => {
    if (unanswered) missing.push(label);
  };
  need('body mass index or mid-upper-arm circumference', must.bmiScore === null);
  need('weight loss', must.weightLossScore === null);
  need('acute disease effect', must.acuteDiseaseScore === null);
  need(
    'days of little or no intake',
    num(data.screening.daysOfNegligibleIntake) === null &&
      data.screening.noNutritionalIntakeOver5Days !== 'no'
  );
  need(
    'proportion of usual intake',
    num(data.dietaryRecall.proportionOfUsualIntakePercent) === null
  );
  need(
    'swallowing difficulty',
    data.gastrointestinal.dysphagia === '' && data.gastrointestinal.dysphagiaScreenOutcome === ''
  );
  // The rest only matter where the other answers leave the result open.
  need('acute illness', glim.diagnosis === '' && data.screening.acutelyIll === '');
  need('date of birth', glim.diagnosis === '' && age === null);
  const refeedingOpen = refeeding.risk === '';
  need(
    'measured height and weight (for refeeding risk)',
    refeedingOpen && must.bmi === null && must.bmiScore !== null && must.bmiScore > 0
  );
  need(
    'earlier weight (for refeeding risk)',
    refeedingOpen &&
      must.weightLossPercent === null &&
      must.weightLossScore !== null &&
      must.weightLossScore > 0
  );
  need('alcohol intake', refeedingOpen && num(data.hydration.alcoholUnitsPerWeek) === null);
  return missing;
}

/**
 * Public entry point. Pure and deterministic: no I/O, no clock. The caller
 * supplies the assessment date via `data.dietitian.assessmentDate`, so age is
 * computed from recorded data rather than from `Date.now()`.
 */
export function calculateNutritionRisk(data: DieticAssessment): GradingResult {
  const firedRules: FiredRule[] = [];

  const age = ageInYears(data.patient.birthDate, data.dietitian.assessmentDate);

  // --- MUST (primary instrument) ------------------------------------------
  const must = scoreMust(data);
  firedRules.push(...must.firedRules);

  // --- GLIM ---------------------------------------------------------------
  const glim = scoreGlim(data, must, age);
  firedRules.push(...glim.firedRules);

  // --- Secondary instruments ----------------------------------------------
  const sarcf = scoreSarcf(data);
  firedRules.push(...sarcf.firedRules);

  const scoff = scoreScoff(data);
  firedRules.push(...scoff.firedRules);

  const refeeding = scoreRefeedingRisk(data, must);
  firedRules.push(...refeeding.firedRules);

  const nrs2002Score = num(data.screening.nrs2002Score);
  if (nrs2002Score !== null && nrs2002Score >= 3) {
    firedRules.push(
      rule(
        'R-NRS2002-AT-RISK',
        'nrs-2002',
        'total',
        nrs2002Score,
        'high',
        'screening',
        `NRS-2002 score ${nrs2002Score} is at or above the at-risk threshold of 3.`
      )
    );
  }

  // --- Composite risk (max-grade) ------------------------------------------
  let computedCompositeRisk: CompositeRisk = mustContribution(must.risk);

  if (glim.diagnosis === 'severe') computedCompositeRisk = worse(computedCompositeRisk, 'critical');
  else if (glim.diagnosis === 'moderate')
    computedCompositeRisk = worse(computedCompositeRisk, 'high');

  if (refeeding.risk === 'high' || refeeding.risk === 'highest')
    computedCompositeRisk = worse(computedCompositeRisk, 'critical');

  if (nrs2002Score !== null && nrs2002Score >= 3) {
    computedCompositeRisk = worse(computedCompositeRisk, 'high');
  }
  if (sarcf.atRisk) computedCompositeRisk = worse(computedCompositeRisk, 'moderate');

  const intake = num(data.dietaryRecall.proportionOfUsualIntakePercent);
  if (intake !== null && intake < 50) {
    computedCompositeRisk = worse(computedCompositeRisk, 'high');
    firedRules.push(
      rule(
        'R-COMPOSITE-INTAKE',
        'composite',
        'intake',
        null,
        'high',
        'dietary intake',
        `Oral intake is ${intake}% of usual, below half of the estimated requirement.`
      )
    );
  }
  if (must.bmi !== null && must.bmi < 16) {
    computedCompositeRisk = worse(computedCompositeRisk, 'critical');
    firedRules.push(
      rule(
        'R-COMPOSITE-BMI-16',
        'composite',
        'bmi',
        null,
        'critical',
        'anthropometry',
        `Body mass index ${must.bmi} kg/m² is below 16.`
      )
    );
  }
  if (
    must.weightLossPercent !== null &&
    must.weightLossPercent > 15 &&
    data.anthropometry.weightLossIsIntentional !== 'yes'
  ) {
    computedCompositeRisk = worse(computedCompositeRisk, 'critical');
    firedRules.push(
      rule(
        'R-COMPOSITE-WL-15',
        'composite',
        'weight-loss',
        null,
        'critical',
        'weight history',
        `Unintentional weight loss of ${must.weightLossPercent}% exceeds 15%.`
      )
    );
  }
  const unsafeSwallow =
    data.gastrointestinal.dysphagiaScreenOutcome === 'fail' ||
    (data.gastrointestinal.dysphagia === 'yes' &&
      data.gastrointestinal.speechAndLanguageTherapy !== 'yes');
  if (unsafeSwallow) {
    computedCompositeRisk = worse(computedCompositeRisk, 'critical');
    firedRules.push(
      rule(
        'R-COMPOSITE-SWALLOW',
        'composite',
        'swallow',
        null,
        'critical',
        'gastrointestinal',
        'An unsafe or unassessed swallow carries an aspiration risk.'
      )
    );
  }

  // Low is reassuring, so it waits for the answers that could raise it.
  const missing = missingInputs(data, must, glim, refeeding, age);
  if (computedCompositeRisk === 'low' && missing.length > 0) computedCompositeRisk = '';

  // --- Dietitian override ---------------------------------------------------
  // The override changes the risk category only. Safety flags are computed
  // independently below and are always reported.
  const override = data.plan.overrideCompositeRisk;
  const finalCompositeRisk: CompositeRisk =
    override && RISK_ORDER.includes(override) ? override : computedCompositeRisk;
  const compositeProvisional =
    missing.length > 0 &&
    finalCompositeRisk === computedCompositeRisk &&
    (computedCompositeRisk === 'moderate' || computedCompositeRisk === 'high');
  const overrideReason =
    finalCompositeRisk !== computedCompositeRisk ? data.plan.overrideReason : '';

  const flags = detectFlags(data, {
    must,
    glim,
    sarcf,
    scoff,
    refeedingRisk: refeeding.risk,
    age,
    missing
  });

  return {
    mustBmiScore: must.bmiScore,
    mustWeightLossScore: must.weightLossScore,
    mustAcuteDiseaseScore: must.acuteDiseaseScore,
    mustScore: must.total,
    mustMinimumScore: must.minimumTotal,
    mustRisk: must.risk,
    mustIsEstimated: must.estimated,
    bmi: must.bmi,
    adjustedWeightKg: must.adjustedWeightKg,
    weightLossPercent: must.weightLossPercent,
    glimPhenotypicCriteria: glim.phenotypic,
    glimEtiologicCriteria: glim.etiologic,
    glimDiagnosis: glim.diagnosis,
    nrs2002Score,
    sarcfScore: sarcf.score,
    scoffScore: scoff.score,
    refeedingRisk: refeeding.risk,
    energyRequirementKcal: num(data.screening.energyRequirementKcal),
    proteinRequirementG: num(data.screening.proteinRequirementG),
    computedCompositeRisk,
    finalCompositeRisk,
    compositeProvisional,
    overrideReason,
    recommendation: deriveRecommendation(finalCompositeRisk),
    firedRules,
    flags
  };
}

/** Display labels for the composite nutrition risk bands. */
export const COMPOSITE_RISK_LABELS: Record<CompositeRisk, string> = {
  '': 'Incomplete',
  low: 'Low risk',
  moderate: 'Moderate risk',
  high: 'High risk',
  critical: 'Critical risk'
};

/** Display labels for the MUST risk categories. */
export const MUST_RISK_LABELS: Record<MustRisk, string> = {
  '': 'Incomplete',
  low: 'Low risk (MUST 0)',
  medium: 'Medium risk (MUST 1)',
  high: 'High risk (MUST 2 or more)'
};

/** Display labels for the GLIM malnutrition diagnosis. */
export const GLIM_DIAGNOSIS_LABELS: Record<string, string> = {
  '': 'Incomplete',
  none: 'No GLIM malnutrition diagnosis',
  moderate: 'Moderate malnutrition (GLIM)',
  severe: 'Severe malnutrition (GLIM)'
};

/** Display labels for the overall recommendation. */
export const RECOMMENDATION_LABELS: Record<string, string> = {
  '': 'Incomplete',
  'routine-care': 'Routine clinical care',
  'observe-and-rescreen': 'Observe, document intake, and rescreen',
  'dietetic-treatment-plan': 'Treat — dietetic care plan',
  'urgent-referral': 'Urgent nutrition-support referral',
  discharge: 'Discharge from the dietetic service'
};

/** Composite risk as shown, marked "at least" while missing answers could raise it. */
export function compositeRiskDisplay(
  result: Pick<GradingResult, 'finalCompositeRisk' | 'compositeProvisional'>
): string {
  const label = COMPOSITE_RISK_LABELS[result.finalCompositeRisk];
  return result.compositeProvisional ? `At least: ${label}` : label;
}

/** MUST total as shown: a minimum while a step is not scored. */
export function mustTotalDisplay(
  result: Pick<GradingResult, 'mustScore' | 'mustMinimumScore'>
): string {
  if (result.mustScore !== null) return `${result.mustScore} / 6`;
  return result.mustMinimumScore > 0 ? `At least ${result.mustMinimumScore} / 6` : 'Incomplete';
}

/** One MUST step score as shown. */
export function mustStepDisplay(score: number | null): string {
  return score === null ? 'Not answered' : String(score);
}
