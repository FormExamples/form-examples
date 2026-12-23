// Composite grader for Perioperative Optimization.
//
// Evaluates the eight domains, gates each against the time remaining before
// surgery, and combines them by max-grade into a surgical readiness band.
// The public entry point is `calculateOptimization(data)`.
//
// Pure and deterministic: both dates come from the recorded data.

import type {
  DomainResult,
  DomainStatus,
  GradingResult,
  PerioperativeOptimization,
  Readiness
} from './types';
import { num } from './utils';
import {
  DOMAIN_EVALUATORS,
  DOMAIN_ORDER,
  computeAuditCScore,
  computeBmi,
  computeFriedPhenotypeScore,
  computeMustScore,
  computeWeightLossPercent,
  isAuditCProvisional,
  isMustProvisional,
  mustRisk
} from './domain-rules';
import { detectFlags } from './flagged-issues';
import { gateDomain, recommendedEarliestSurgeryDate, weeksBetween } from './gating';

export const READINESS_ORDER: Readiness[] = [
  'ready',
  'optimization-in-progress',
  'optimization-required',
  'defer-surgery'
];

/** Map a domain status onto the readiness band it implies. */
export const STATUS_TO_READINESS: Record<Exclude<DomainStatus, ''>, Readiness> = {
  optimized: 'ready',
  'not-applicable': 'ready',
  'in-progress': 'optimization-in-progress',
  'action-required': 'optimization-required',
  'insufficient-time': 'defer-surgery'
};

/** Return whichever of two readiness bands is worse. */
export function worse(a: Readiness, b: Readiness): Readiness {
  return READINESS_ORDER.indexOf(b) > READINESS_ORDER.indexOf(a) ? b : a;
}

/**
 * Public entry point. Pure and deterministic.
 *
 * @param {object} data - the assessment data model from emptyAssessment()
 * @returns {object} the grading result
 */
export function calculateOptimization(data: PerioperativeOptimization): GradingResult {
  const weeksToSurgery = weeksBetween(
    data.assessment.assessmentDate,
    data.procedure.plannedSurgeryDate
  );
  const gatingApplied = weeksToSurgery !== null;

  // --- Evaluate and gate each domain ---------------------------------------
  const domains: DomainResult[] = DOMAIN_ORDER.map((domain) => {
    const evaluation = DOMAIN_EVALUATORS[domain](data);
    const gated = gateDomain(evaluation, weeksToSurgery);
    return {
      domain,
      status: gated.status,
      triggered: evaluation.triggered,
      leadTimeWeeks: evaluation.leadTimeWeeks,
      weeksShortfall: gated.weeksShortfall,
      interventionStarted: evaluation.started,
      ruleId: evaluation.ruleId,
      finding: evaluation.finding,
      intervention: evaluation.intervention
    };
  });

  // --- Composite readiness (max-grade) --------------------------------------
  let computedReadiness: Readiness | '' = 'ready';
  for (const d of domains) {
    if (d.status) computedReadiness = worse(computedReadiness, STATUS_TO_READINESS[d.status]);
  }

  // Two findings force a deferral regardless of the time available, because
  // they are unsafe to operate on rather than merely unoptimized.
  const hb = num(data.anaemia.haemoglobinGPerL);
  const hba1c = num(data.glycaemic.hba1cMmolPerMol);
  if (hb !== null && hb < 80) computedReadiness = 'defer-surgery';
  if (hba1c !== null && hba1c >= 69) computedReadiness = 'defer-surgery';

  // "Ready" needs every domain assessed. A worse band stands, but it is the least
  // severe still possible, except that nothing is worse than deferral.
  const notAssessed = domains.filter((d) => d.status === '').length;
  if (notAssessed > 0 && computedReadiness === 'ready') computedReadiness = '';

  // --- Clinician override -----------------------------------------------------
  // Changes the band only. Safety flags below are computed independently.
  const override = data.signoff.overrideReadiness;
  const overridden = READINESS_ORDER.includes(override as Readiness);
  const finalReadiness = overridden ? override : computedReadiness;
  const overrideReason = finalReadiness !== computedReadiness ? data.signoff.overrideReason : '';

  const provisional =
    !overridden && notAssessed > 0 && finalReadiness !== '' && finalReadiness !== 'defer-surgery';

  // --- Derived instrument scores ------------------------------------------------
  const mustScore = computeMustScore(data);
  const mustProvisional = isMustProvisional(data);
  const auditCScore = computeAuditCScore(data);
  const auditCProvisional = isAuditCProvisional(data);

  const flags = detectFlags(data, {
    domains,
    mustScore,
    mustProvisional,
    auditCScore,
    auditCProvisional,
    weeksToSurgery
  });
  const fried = computeFriedPhenotypeScore(data);

  const counts = {
    optimized: domains.filter((d) => d.status === 'optimized' || d.status === 'not-applicable')
      .length,
    inProgress: domains.filter((d) => d.status === 'in-progress').length,
    actionRequired: domains.filter((d) => d.status === 'action-required').length,
    insufficientTime: domains.filter((d) => d.status === 'insufficient-time').length,
    notAssessed
  };

  return {
    weeksToSurgery,
    gatingApplied,
    domains,
    counts,
    bmi: computeBmi(data),
    weightLossPercent: computeWeightLossPercent(data),
    mustScore,
    mustProvisional,
    mustRisk: mustRisk(mustScore),
    auditCScore,
    auditCProvisional,
    stopBangScore: num(data.cardioresp.stopBangScore),
    dukeActivityStatusIndex: num(data.fitness.dukeActivityStatusIndex),
    clinicalFrailtyScale: num(data.frailty.clinicalFrailtyScale),
    friedPhenotypeScore: fried.score,
    friedFrailtyCategory: fried.category,
    friedProvisional: fried.provisional,
    computedReadiness,
    finalReadiness,
    provisional,
    overrideReason,
    gateDecision: data.signoff.gateDecision as GradingResult['gateDecision'],
    recommendedEarliestSurgeryDate: recommendedEarliestSurgeryDate(
      domains,
      data.procedure.plannedSurgeryDate
    ),
    flags
  };
}
