import type { AssessmentData, FiredRule } from './types.js';

// Tangri 4-variable Kidney Failure Risk Equation (KFRE, JAMA 2011 / 2016 non-North American recalibrated)
// Predicts 2-year and 5-year risk (%) of kidney failure (ESRD / KRT) in adults with CKD stages 3-5 (eGFR < 60).
// Formula (non-North American / NICE NG203 coefficients):
//   lp = -0.2201*(age/10 - 7.036) + 0.2467*(male - 0.5642) - 0.5567*(eGFR/5 - 7.222) + 0.4510*(ln(uACR_mg_g) - 5.137)
//   risk_2yr = 1 - 0.9832^exp(lp)
//   risk_5yr = 1 - 0.9365^exp(lp)
// (uACR in mg/mmol is converted to mg/g via * 8.84)
export function evaluateKfre(data: Partial<AssessmentData>) {
  const d = data || {};
  const labs = d.labs || ({} as Partial<AssessmentData['labs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const age = labs.ageYears;
  const sex = String(labs.sex || '');
  const egfr = labs.egfrMlMin;
  const uacr = labs.uacrMgMmol;

  if (age === null || age === undefined || age <= 0) missingItems.push('age (years)');
  if (sex !== 'male' && sex !== 'female') missingItems.push('sex (male/female)');
  if (egfr === null || egfr === undefined || egfr <= 0) missingItems.push('eGFR (mL/min/1.73m2)');
  if (uacr === null || uacr === undefined || uacr <= 0) missingItems.push('urine ACR (mg/mmol)');

  // NICE NG203: ACR 70 mg/mmol or more is a referral criterion on its own.
  const uacrHigh = uacr !== null && uacr !== undefined && uacr >= 70;
  if (uacrHigh) {
    firedRules.push({
      id: 'R-KFRE-NICE-ACR70',
      instrument: 'kfre-4var',
      points: 3,
      band: '',
      category: 'nephrology-referral',
      description: `Urine ACR ${uacr} mg/mmol (>=70) meets a NICE NG203 nephrology referral criterion whatever the KFRE result.`
    });
  }

  if (missingItems.length > 0) {
    return { risk2yrPct: null, risk5yrPct: null, egfr, uacr, uacrHigh, firedRules, missingItems };
  }

  const male = sex === 'male' ? 1 : 0;
  const uacrMgG = Number(uacr) * 8.84;
  const lp =
    -0.2201 * (Number(age) / 10 - 7.036) +
    0.2467 * (male - 0.5642) -
    0.5567 * (Number(egfr) / 5 - 7.222) +
    0.451 * (Math.log(uacrMgG) - 5.137);
  const expLp = Math.exp(lp);
  const r2 = (1 - Math.pow(0.9832, expLp)) * 100;
  const r5 = (1 - Math.pow(0.9365, expLp)) * 100;
  const risk2yrPct = Math.round(Math.min(100, Math.max(0, r2)) * 10) / 10;
  const risk5yrPct = Math.round(Math.min(100, Math.max(0, r5)) * 10) / 10;

  if (risk5yrPct >= 5.0) {
    firedRules.push({
      id: 'R-KFRE-NICE-5PCT',
      instrument: 'kfre-4var',
      points: 3,
      band: 'high-risk',
      category: 'nephrology-referral',
      description: `5-year KFRE risk ${risk5yrPct}% (>=5%) meets NICE NG203 nephrology referral threshold.`
    });
  } else if (risk5yrPct >= 3.0) {
    firedRules.push({
      id: 'R-KFRE-MOD-3PCT',
      instrument: 'kfre-4var',
      points: 1,
      band: 'moderate-risk',
      category: 'ckd-monitoring',
      description: `5-year KFRE risk ${risk5yrPct}% (3.0–4.9%) — intensified CKD optimization and monitoring.`
    });
  } else {
    firedRules.push({
      id: 'R-KFRE-LOW-01',
      instrument: 'kfre-4var',
      points: 0,
      band: 'low-risk',
      category: 'ckd-monitoring',
      description: `5-year KFRE risk ${risk5yrPct}% (<3.0%) — low near-term progression risk.`
    });
  }

  if (risk2yrPct >= 20.0) {
    firedRules.push({
      id: 'R-KFRE-KRT-20PCT',
      instrument: 'kfre-4var',
      points: 2,
      band: 'high-risk',
      category: 'krt-planning',
      description: `2-year KFRE risk ${risk2yrPct}% (>=20%) — initiate kidney replacement therapy / vascular access education.`
    });
  }

  return { risk2yrPct, risk5yrPct, egfr: Number(egfr), uacr, uacrHigh, firedRules, missingItems };
}
