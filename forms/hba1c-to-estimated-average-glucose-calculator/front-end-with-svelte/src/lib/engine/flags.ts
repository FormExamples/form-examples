import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    ifccMmolMol: number | null;
    dcctPct: number | null;
    eagMmolL: number | null;
    eagMgDl: number | null;
    rbcTurnover: string;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.rbcTurnover === 'yes') {
    flags.push({
      id: 'F-A1C-RBC-001',
      category: 'hba1c-unreliable-rbc',
      priority: 'high',
      description:
        'Altered red-cell turnover, pregnancy, haemolysis, CKD/EPO, or haemoglobinopathy — HbA1c is unreliable for diagnosis or titration.',
      suggestedAction:
        'Use fasting plasma glucose, OGTT, fructosamine, or continuous glucose monitoring (CGM/GMI) instead.'
    });
  }
  if (ev.ifccMmolMol !== null && ev.ifccMmolMol >= 75) {
    flags.push({
      id: 'F-A1C-HIGH-001',
      category: 'marked-hyperglycaemia',
      priority: 'high',
      description: `Markedly elevated HbA1c (${ev.ifccMmolMol} mmol/mol / ${ev.dcctPct}%; eAG ${ev.eagMmolL} mmol/L) — assess for osmotic symptoms, ketones, and urgent treatment intensification.`,
      suggestedAction:
        'Check capillary glucose/ketones immediately if unwell and schedule urgent diabetes medication review.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing HbA1c input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide IFCC HbA1c (mmol/mol) and altered RBC turnover status.'
    });
  }
  return flags;
}
