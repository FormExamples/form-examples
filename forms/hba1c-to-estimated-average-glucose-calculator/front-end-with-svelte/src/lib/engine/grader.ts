import type { AssessmentData, GradingResult } from './types.js';

import { evaluateHba1c } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateHba1c(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.ifccMmolMol !== null) {
    if (ev.ifccMmolMol >= 75) {
      riskBand = 'markedly-elevated-diabetes';
      recommendedAction = `Markedly elevated HbA1c (${ev.ifccMmolMol} mmol/mol = ${ev.dcctPct}%; eAG ${ev.eagMmolL} mmol/L) — urgent glycaemic intensification and ketone/symptom screen.`;
    } else if (ev.ifccMmolMol >= 48) {
      riskBand = 'diabetes-range';
      recommendedAction = `Diabetes diagnostic range (HbA1c ${ev.ifccMmolMol} mmol/mol = ${ev.dcctPct}%; eAG ${ev.eagMmolL} mmol/L) — confirm with repeat test if asymptomatic, or review individualized NICE NG28 target.`;
    } else if (ev.ifccMmolMol >= 42) {
      riskBand = 'non-diabetic-hyperglycaemia';
      recommendedAction = `Non-diabetic hyperglycaemia / prediabetes (HbA1c ${ev.ifccMmolMol} mmol/mol = ${ev.dcctPct}%) — refer to structured Diabetes Prevention Programme and repeat HbA1c annually.`;
    } else if (complete) {
      riskBand = 'normal-glycaemia';
      recommendedAction = `Normal glycaemic range (HbA1c ${ev.ifccMmolMol} mmol/mol = ${ev.dcctPct}%; eAG ${ev.eagMmolL} mmol/L) — routine preventive care.`;
    }
  }

  // HbA1c cannot classify a patient with altered red-cell turnover (NICE/WHO):
  // never clear them as normal, and do not diagnose from a high value either.
  if (ev.rbcTurnover === 'yes' && ev.ifccMmolMol !== null) {
    const value = `HbA1c ${ev.ifccMmolMol} mmol/mol`;
    const confirm = 'confirm with fasting plasma glucose, OGTT or CGM';
    if (ev.ifccMmolMol >= 75) {
      recommendedAction = `${value} is markedly raised but unreliable here — check capillary glucose and ketones now, and ${confirm}. Do not titrate from HbA1c.`;
    } else if (ev.ifccMmolMol >= 48) {
      recommendedAction = `${value} is in the diabetes range but is unreliable here — do not diagnose or titrate from it; ${confirm}.`;
    } else {
      riskBand = '';
      recommendedAction = `${value} cannot be classified because HbA1c is unreliable here — do not treat it as normal; ${confirm}.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.eagMmolL,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}
