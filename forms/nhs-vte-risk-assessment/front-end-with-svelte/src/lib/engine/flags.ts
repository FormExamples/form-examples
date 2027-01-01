import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    vteRiskCount: number;
    bleedRiskCount: number;
    reducedMobility: string;
    medicalNotReducedMobility: boolean;
    patientRiskFactors: boolean;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'mechanical-prophylaxis-bleeding-risk') {
    flags.push({
      id: 'F-VTE-BLEED-001',
      category: 'pharmacological-contraindication',
      priority: 'high',
      description:
        'Thrombosis risk present alongside major bleeding risk — DO NOT prescribe pharmacological LMWH/fondaparinux without senior review.',
      suggestedAction:
        'Offer mechanical prophylaxis (intermittent pneumatic compression or anti-embolism stockings unless contraindicated) and reassess bleeding risk daily.'
    });
  }
  if (riskBand === 'pharmacological-prophylaxis-indicated') {
    flags.push({
      id: 'F-VTE-RX-001',
      category: 'vte-prophylaxis-prescribe',
      priority: 'medium',
      description:
        'Hospital-acquired thrombosis risk outweighs bleeding risk (NICE NG89) — prescribe VTE prophylaxis within 14 hours of admission.',
      suggestedAction:
        'Prescribe weight- and renal-adjusted LMWH (or fondaparinux/DOAC per specialty protocol) and reassess at 24 hours.'
    });
  }
  if (ev.medicalNotReducedMobility && ev.patientRiskFactors) {
    flags.push({
      id: 'F-VTE-PAT-001',
      category: 'other',
      priority: 'medium',
      description:
        'Patient-related thrombosis risk factor(s) recorded without significantly reduced mobility or qualifying surgery/trauma: no prophylaxis is indicated for a medical patient.',
      suggestedAction:
        'If this is a surgical admission, assess thrombosis and bleeding risk; reassess if mobility or condition changes.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing NHS VTE item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction:
        'Complete mobility, thrombosis, and bleeding risk sections within 14 hours of admission.'
    });
  }
  return flags;
}
