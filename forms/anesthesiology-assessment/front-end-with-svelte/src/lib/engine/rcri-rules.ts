// Revised Cardiac Risk Index (Lee Index) — 6 criteria, each worth 1 point.
//
// RCRI-001  High-risk surgery: intraperitoneal, intrathoracic or suprainguinal vascular
// RCRI-002  History of ischaemic heart disease (clinician-confirmed)
// RCRI-003  History of congestive heart failure (clinician-confirmed)
// RCRI-004  History of cerebrovascular disease — stroke or TIA
// RCRI-005  Insulin-dependent diabetes (auto from medication flag)
// RCRI-006  Pre-op serum creatinine >177 µmol/L (>2 mg/dL)
//
// Score risk mapping: 0 = low, 1 = medium, 2 = high, >=3 = critical.
// Major cardiac event risk (Devereaux et al., CMAJ 2005;173:627-34): 0 = 0.4%, 1 = 1.0%, 2 = 2.4%, >=3 = 5.4%.

import type { AssessmentData, FiredRule, RcriResult, RiskLevel } from './types';

export function rcriRiskFromScore(score: number): RiskLevel {
  if (score >= 3) return 'critical';
  if (score === 2) return 'high';
  if (score === 1) return 'medium';
  return 'low';
}

export function rcriMacePercent(score: number): number {
  if (score >= 3) return 5.4;
  if (score === 2) return 2.4;
  if (score === 1) return 1.0;
  return 0.4;
}

export function evaluateRcri(d: AssessmentData): RcriResult {
  const ip = d.investigationsAndPlan;
  const meds = d.medications;
  const firedRules: FiredRule[] = [];
  let score = 0;

  if (ip.rcriHighRiskSurgery === 'yes') {
    score++;
    firedRules.push({
      id: 'RCRI-001',
      category: 'Cardiac',
      description: 'High-risk surgery (intraperitoneal, intrathoracic or suprainguinal vascular).',
      riskLevel: 'medium'
    });
  }
  if (ip.rcriIschaemicHeartDisease === 'yes') {
    score++;
    firedRules.push({
      id: 'RCRI-002',
      category: 'Cardiac',
      description: 'History of ischaemic heart disease.',
      riskLevel: 'medium'
    });
  }
  if (ip.rcriCongestiveHeartFailure === 'yes') {
    score++;
    firedRules.push({
      id: 'RCRI-003',
      category: 'Cardiac',
      description: 'History of congestive heart failure.',
      riskLevel: 'medium'
    });
  }
  if (ip.rcriCerebrovascularDisease === 'yes') {
    score++;
    firedRules.push({
      id: 'RCRI-004',
      category: 'Cardiac',
      description: 'History of cerebrovascular disease (stroke / TIA).',
      riskLevel: 'medium'
    });
  }
  if (meds.onInsulin === 'yes') {
    score++;
    firedRules.push({
      id: 'RCRI-005',
      category: 'Cardiac',
      description: 'Insulin-dependent diabetes.',
      riskLevel: 'medium'
    });
  }
  if (ip.rcriHighCreatinine === 'yes') {
    score++;
    firedRules.push({
      id: 'RCRI-006',
      category: 'Cardiac',
      description: 'Serum creatinine >177 µmol/L (>2 mg/dL).',
      riskLevel: 'medium'
    });
  }

  const missing = [
    ...(ip.rcriHighRiskSurgery ? [] : ['high-risk surgery']),
    ...(ip.rcriIschaemicHeartDisease ? [] : ['ischaemic heart disease']),
    ...(ip.rcriCongestiveHeartFailure ? [] : ['heart failure']),
    ...(ip.rcriCerebrovascularDisease ? [] : ['cerebrovascular disease']),
    ...(meds.onInsulin ? [] : ['insulin']),
    ...(ip.rcriHighCreatinine ? [] : ['creatinine'])
  ];
  // Unanswered criteria can only add points. From 3 the band and the event rate are final.
  const complete = missing.length === 0;
  const final = complete || score >= 3;

  return {
    score: complete ? score : null,
    partialScore: score,
    macePercent: final ? rcriMacePercent(score) : null,
    riskLevel: final || score > 0 ? rcriRiskFromScore(score) : '',
    provisional: !final && score > 0,
    missing,
    firedRules
  };
}
