import type { EndoscopyRequest, RiskBand, FiredRule } from './types';

// ----------------------------------------------------------------------
// Axis D — Pre-procedure risk (local bleeding and comorbidity points + anticoag)
// ----------------------------------------------------------------------
//
// These points are a local count, not the Glasgow-Blatchford or Rockall score. The
// form does not ask for urea, sex-specific haemoglobin, pulse, blood pressure,
// syncope, melaena or liver disease, so neither published score can be worked out.
// The points and their cut-offs are not validated. They are combined
// with the BSG/ESGE anticoagulant / antiplatelet stratification into a low /
// moderate / high risk band plus a recommended anticoagulant action. Rule IDs
// are stable (R-RISK-*).

// High-bleeding-risk procedures per BSG/ESGE.
const HIGH_RISK_PROCEDURES = ['ercp', 'eus'];

/**
 * Local bleeding points from haemoglobin, the anaemia and GI bleeding flags, and
 * cardiac / renal disease (0-13).
 */
export function countBleedingPoints(d: EndoscopyRequest): number {
  let score = 0;
  const hb = d.redFlags.haemoglobinGL;
  if (typeof hb === 'number') {
    if (hb < 100) score += 6;
    else if (hb < 120) score += 3;
    else if (hb < 130) score += 1;
  }
  if (d.redFlags.redFlagGiBleeding === true) score += 2;
  if (d.redFlags.redFlagAnaemia === true) score += 1;
  if (d.comorbidities.chronicKidneyDisease === true) score += 2;
  if (d.comorbidities.cardiacNyhaClass === 'III' || d.comorbidities.cardiacNyhaClass === 'IV')
    score += 2;
  return score;
}

/**
 * Local comorbidity points from the age flag, GI bleeding, cardiac / renal disease,
 * and ASA grade (0-9).
 */
export function countComorbidityPoints(d: EndoscopyRequest): number {
  let score = 0;
  if (d.redFlags.redFlagAgeOver55 === true) score += 1;
  if (d.redFlags.redFlagGiBleeding === true) score += 1;
  if (d.comorbidities.cardiacNyhaClass === 'III' || d.comorbidities.cardiacNyhaClass === 'IV')
    score += 2;
  if (d.comorbidities.chronicKidneyDisease === true) score += 2;
  if (d.comorbidities.asaGrade === 'IV' || d.comorbidities.asaGrade === 'V') score += 3;
  else if (d.comorbidities.asaGrade === 'III') score += 1;
  return score;
}

/**
 * Axis D — pre-procedure risk.
 *
 * Compute the risk band, the local bleeding and comorbidity points, the
 * anticoagulant action text, and the fired risk rules.
 */
export function gradeRisk(r: EndoscopyRequest): {
  riskBand: RiskBand;
  bleedingPoints: number;
  comorbidityPoints: number;
  anticoagulantAction: string;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  const bleeding = countBleedingPoints(r);
  const comorbidity = countComorbidityPoints(r);

  let band: RiskBand = 'low';
  const highProcedure = HIGH_RISK_PROCEDURES.includes(r.request.requestedProcedure);
  const onAnticoag = r.medication.takingAnticoagulant === true;
  const onDualAntiplatelet =
    r.medication.takingAntiplatelet === true &&
    (r.medication.antiplateletAgent === 'dual' ||
      r.medication.antiplateletAgent === 'clopidogrel' ||
      r.medication.antiplateletAgent === 'ticagrelor' ||
      r.medication.antiplateletAgent === 'prasugrel');

  // Band from scores.
  if (bleeding >= 7 || comorbidity >= 5) {
    band = 'high';
    firedRules.push({
      ruleId: 'R-RISK-POINTS-HIGH',
      axis: 'risk',
      category: 'bleeding-score',
      description: `Bleeding points ${bleeding}, comorbidity points ${comorbidity} (local count) — high bleeding / mortality risk.`
    });
  } else if (bleeding >= 3 || comorbidity >= 2) {
    band = 'moderate';
    firedRules.push({
      ruleId: 'R-RISK-POINTS-MODERATE',
      axis: 'risk',
      category: 'bleeding-score',
      description: `Bleeding points ${bleeding}, comorbidity points ${comorbidity} (local count) — moderate bleeding risk.`
    });
  } else {
    firedRules.push({
      ruleId: 'R-RISK-POINTS-LOW',
      axis: 'risk',
      category: 'bleeding-score',
      description: `Bleeding points ${bleeding}, comorbidity points ${comorbidity} (local count) — low bleeding risk.`
    });
  }

  // Anticoagulant stratification escalates the band on high-risk procedures.
  let anticoagulantAction = 'No anticoagulant / antiplatelet management required.';
  if (onAnticoag) {
    const agent = r.medication.anticoagulantAgent || 'anticoagulant';
    if (highProcedure || bleeding >= 7) {
      band = 'high';
      firedRules.push({
        ruleId: 'R-RISK-ANTICOAG-HIGH-PROCEDURE',
        axis: 'risk',
        category: 'anticoagulant',
        description: `On ${agent} for a high-bleeding-risk procedure — BSG/ESGE peri-procedure plan required.`
      });
      anticoagulantAction =
        agent === 'warfarin'
          ? 'Warfarin: stop 5 days pre-procedure, check INR, bridge if high thrombotic risk per BSG/ESGE.'
          : `DOAC (${agent}): omit on the day (and the day before for high-risk procedures) per BSG/ESGE; confirm renal function.`;
    } else {
      if (band === 'low') band = 'moderate';
      firedRules.push({
        ruleId: 'R-RISK-ANTICOAG-LOW-PROCEDURE',
        axis: 'risk',
        category: 'anticoagulant',
        description: `On ${agent} for a low-bleeding-risk procedure — may continue per BSG/ESGE.`
      });
      anticoagulantAction = `On ${agent}: low-bleeding-risk procedure — anticoagulation may usually continue (confirm per BSG/ESGE).`;
    }
  } else if (onDualAntiplatelet) {
    if (highProcedure && band === 'low') band = 'moderate';
    firedRules.push({
      ruleId: 'R-RISK-ANTIPLATELET',
      axis: 'risk',
      category: 'antiplatelet',
      description: `On ${r.medication.antiplateletAgent} antiplatelet therapy — review per BSG/ESGE for high-risk procedures.`
    });
    anticoagulantAction = `On ${r.medication.antiplateletAgent}: continue aspirin; review thienopyridine / dual therapy with cardiology for high-risk procedures.`;
  }

  if (r.comorbidities.asaGrade === 'IV' || r.comorbidities.asaGrade === 'V') {
    band = 'high';
    firedRules.push({
      ruleId: 'R-RISK-ASA-HIGH',
      axis: 'risk',
      category: 'asa',
      description: `ASA grade ${r.comorbidities.asaGrade} — high peri-procedure risk; consultant-led sedation planning.`
    });
  }

  return {
    riskBand: band,
    bleedingPoints: bleeding,
    comorbidityPoints: comorbidity,
    anticoagulantAction,
    firedRules
  };
}

export { HIGH_RISK_PROCEDURES };
