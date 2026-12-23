// Composite grader for the Dietetic Assessment.
//
// Composes the MUST rules in must-rules.js, the GLIM / SARC-F / SCOFF /
// refeeding rules in glim-rules.js, and the safety flags in
// flagged-issues.js into a single pure, deterministic grading result. The
// public entry point is `calculateNutritionRisk(data)`. The output shape and
// the rule / flag IDs are identical across every front-end and the back-end.
//
// Algorithm: max-grade. The worst band across every instrument sets the
// composite risk, so a single critical finding cannot be averaged away.

import { detectFlags } from './flagged-issues.js';
import { scoreGlim, scoreRefeedingRisk, scoreSarcf, scoreScoff, ageInYears } from './glim-rules.js';
import { num, rule, scoreMust } from './must-rules.js';

const RISK_ORDER = ['low', 'moderate', 'high', 'critical'];

/** Return whichever of two composite bands is worse. */
function worse(a, b) {
  return RISK_ORDER.indexOf(b) > RISK_ORDER.indexOf(a) ? b : a;
}

/** Map a MUST risk category onto its composite contribution. */
function mustContribution(mustRisk) {
  if (mustRisk === 'high') return 'high';
  if (mustRisk === 'medium') return 'moderate';
  return 'low';
}

/**
 * Derive the overall recommendation from the composite risk, following the
 * BAPEN MUST management pathway with an urgent tier for critical findings.
 */
function deriveRecommendation(compositeRisk) {
  switch (compositeRisk) {
    case 'critical': return 'urgent-referral';
    case 'high': return 'dietetic-treatment-plan';
    case 'moderate': return 'observe-and-rescreen';
    case 'low': return 'routine-care';
    default: return '';
  }
}

/** The answers still missing before a low composite risk can be reported, in words. */
function missingInputs(
  data,
  must,
  glim,
  refeeding,
  age
) {
  const missing = [];
  const need = (label, unanswered) => {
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
 *
 * @param {object} data - the assessment data model from emptyAssessment()
 * @returns {{
 *   mustBmiScore:number|null, mustWeightLossScore:number|null, mustAcuteDiseaseScore:number|null,
 *   mustScore:number|null, mustMinimumScore:number, mustRisk:string, mustIsEstimated:boolean,
 *   bmi:number|null, weightLossPercent:number|null,
 *   glimPhenotypicCriteria:string[], glimEtiologicCriteria:string[], glimDiagnosis:string,
 *   nrs2002Score:number|null, sarcfScore:number|null, scoffScore:number|null,
 *   refeedingRisk:string,
 *   energyRequirementKcal:number|null, proteinRequirementG:number|null,
 *   computedCompositeRisk:string, finalCompositeRisk:string, compositeProvisional:boolean, overrideReason:string,
 *   recommendation:string, firedRules:object[], flags:object[]
 * }}
 */
function calculateNutritionRisk(data) {
  const firedRules = [];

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
    firedRules.push(rule('R-NRS2002-AT-RISK', 'nrs-2002', 'total', nrs2002Score, 'high', 'screening',
      `NRS-2002 score ${nrs2002Score} is at or above the at-risk threshold of 3.`));
  }

  // --- Composite risk (max-grade) ------------------------------------------
  let computedCompositeRisk = mustContribution(must.risk);

  if (glim.diagnosis === 'severe') computedCompositeRisk = worse(computedCompositeRisk, 'critical');
  else if (glim.diagnosis === 'moderate') computedCompositeRisk = worse(computedCompositeRisk, 'high');

  if (refeeding.risk === 'high' || refeeding.risk === 'highest')
    computedCompositeRisk = worse(computedCompositeRisk, 'critical');

  if (nrs2002Score !== null && nrs2002Score >= 3) {
    computedCompositeRisk = worse(computedCompositeRisk, 'high');
  }
  if (sarcf.atRisk) computedCompositeRisk = worse(computedCompositeRisk, 'moderate');

  const intake = num(data.dietaryRecall.proportionOfUsualIntakePercent);
  if (intake !== null && intake < 50) {
    computedCompositeRisk = worse(computedCompositeRisk, 'high');
    firedRules.push(rule('R-COMPOSITE-INTAKE', 'composite', 'intake', null, 'high', 'dietary intake',
      `Oral intake is ${intake}% of usual, below half of the estimated requirement.`));
  }
  if (must.bmi !== null && must.bmi < 16) {
    computedCompositeRisk = worse(computedCompositeRisk, 'critical');
    firedRules.push(rule('R-COMPOSITE-BMI-16', 'composite', 'bmi', null, 'critical', 'anthropometry',
      `Body mass index ${must.bmi} kg/m² is below 16.`));
  }
  if (must.weightLossPercent !== null
      && must.weightLossPercent > 15
      && data.anthropometry.weightLossIsIntentional !== 'yes') {
    computedCompositeRisk = worse(computedCompositeRisk, 'critical');
    firedRules.push(rule('R-COMPOSITE-WL-15', 'composite', 'weight-loss', null, 'critical', 'weight history',
      `Unintentional weight loss of ${must.weightLossPercent}% exceeds 15%.`));
  }
  const unsafeSwallow = data.gastrointestinal.dysphagiaScreenOutcome === 'fail'
    || (data.gastrointestinal.dysphagia === 'yes'
        && data.gastrointestinal.speechAndLanguageTherapy !== 'yes');
  if (unsafeSwallow) {
    computedCompositeRisk = worse(computedCompositeRisk, 'critical');
    firedRules.push(rule('R-COMPOSITE-SWALLOW', 'composite', 'swallow', null, 'critical', 'gastrointestinal',
      'An unsafe or unassessed swallow carries an aspiration risk.'));
  }

  // Low is reassuring, so it waits for the answers that could raise it.
  const missing = missingInputs(data, must, glim, refeeding, age);
  if (computedCompositeRisk === 'low' && missing.length > 0) computedCompositeRisk = '';

  // --- Dietitian override ---------------------------------------------------
  // The override changes the risk category only. Safety flags are computed
  // independently below and are always reported.
  const override = data.plan.overrideCompositeRisk;
  const finalCompositeRisk = RISK_ORDER.includes(override) ? override : computedCompositeRisk;
  const compositeProvisional =
    missing.length > 0 &&
    finalCompositeRisk === computedCompositeRisk &&
    (computedCompositeRisk === 'moderate' || computedCompositeRisk === 'high');
  const overrideReason = finalCompositeRisk !== computedCompositeRisk
    ? data.plan.overrideReason
    : '';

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

export { calculateNutritionRisk, missingInputs, deriveRecommendation, worse, mustContribution, RISK_ORDER };
