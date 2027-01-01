import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    pfRatio: number | null;
    aaGradient: number | null;
    expectedAa: number | null;
    pao2: number | null;
    paco2: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'severe-hypoxaemia-ards') {
    flags.push({
      id: 'F-GAS-ARDS-001',
      category: 'severe-ards-alert',
      priority: 'high',
      description: `Severe hypoxaemia (P/F ratio ${ev.pfRatio} <= 100 mmHg — Berlin Severe ARDS range).`,
      suggestedAction:
        'Lung-protective ventilation (6 mL/kg PBW, plateau <=30 cmH2O), PEEP titration, prone positioning, and senior ICU/ECMO referral evaluation.'
    });
  }
  if (ev.aaGradient !== null && ev.expectedAa !== null && ev.aaGradient > ev.expectedAa) {
    flags.push({
      id: 'F-GAS-SHUNT-001',
      category: 'elevated-aa-gradient',
      priority: 'medium',
      description: `A-a gradient (${ev.aaGradient} mmHg) exceeds age-expected upper limit (${ev.expectedAa} mmHg) — indicates V/Q mismatch, shunt, or diffusion impairment.`,
      suggestedAction:
        'Investigate intrinsic pulmonary/vascular cause (PE, pneumonia, pulmonary oedema, ARDS) rather than pure hypoventilation.'
    });
  }
  if (ev.pao2 !== null && ev.pao2 < 80) {
    flags.push({
      id: 'F-GAS-HYPOX-001',
      category: 'other',
      priority: ev.pao2 < 60 ? 'high' : 'medium',
      description: `Hypoxaemia: PaO2 ${ev.pao2} mmHg is below 80 mmHg.`,
      suggestedAction:
        'Assess airway and breathing, give titrated oxygen to the target saturation, and find the cause.'
    });
  }
  if (ev.paco2 !== null && ev.paco2 > 45) {
    flags.push({
      id: 'F-GAS-HYPERCAP-001',
      category: 'other',
      priority: 'high',
      description: `Hypercapnia: PaCO2 ${ev.paco2} mmHg is above 45 mmHg.`,
      suggestedAction:
        'Check pH, assess for hypoventilation, use controlled oxygen, and get senior review.'
    });
  }
  if (ev.paco2 !== null && ev.paco2 < 35) {
    flags.push({
      id: 'F-GAS-HYPOCAP-001',
      category: 'other',
      priority: 'medium',
      description: `Hypocapnia: PaCO2 ${ev.paco2} mmHg is below 35 mmHg.`,
      suggestedAction:
        'Check pH and assess for hyperventilation and its cause, including compensation for metabolic acidosis.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing blood-gas input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide age, FiO2 (%), PaO2 (mmHg), and PaCO2 (mmHg).'
    });
  }
  return flags;
}
