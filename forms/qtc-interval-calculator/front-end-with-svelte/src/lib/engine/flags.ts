import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    qtcFridericia: number | null;
    qtcBazett: number | null;
    qtcRaw: number | null;
    heartRate: number | null;
    sex: string;
    qtMeds: string;
    upperLimit: number;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'critical-tdp-risk') {
    flags.push({
      id: 'F-QTC-TDP-001',
      category: 'torsades-risk',
      priority: 'high',
      description: `QTc ${ev.qtcFridericia} ms (>= 500 ms) — critical risk of torsades de pointes.`,
      suggestedAction:
        'Place on continuous telemetry, stop offending QT-prolonging drugs, and aggressively replete K+ (>4.0 mmol/L) and Mg2+ (>0.85 mmol/L).'
    });
  }
  if (ev.qtMeds === 'yes' && (riskBand === 'prolonged-qtc' || riskBand === 'critical-tdp-risk')) {
    flags.push({
      id: 'F-QTC-DRUG-001',
      category: 'qt-prolonging-medication',
      priority: 'high',
      description: 'Prolonged QTc while exposed to QT-prolonging medication(s).',
      suggestedAction:
        'Perform urgent pharmacist/prescriber medication review and obtain repeat ECG.'
    });
  }
  if (ev.heartRate !== null && (ev.heartRate < 50 || ev.heartRate > 100)) {
    flags.push({
      id: 'F-QTC-HR-001',
      category: 'rate-correction-note',
      priority: 'low',
      description: `Heart rate ${ev.heartRate} bpm is outside 50–100 bpm — Fridericia QTc (${ev.qtcFridericia} ms) is preferred over Bazett (${ev.qtcBazett} ms).`,
      suggestedAction:
        'Use Fridericia QTc for clinical decisions at bradycardic or tachycardic heart rates.'
    });
  }
  if (ev.qtcRaw !== null && ev.qtcRaw <= 360) {
    flags.push({
      id: 'F-QTC-SHORT-001',
      category: 'other',
      priority: ev.qtcRaw <= 320 ? 'high' : 'medium',
      description: `Short QTc ${ev.qtcFridericia} ms (<= 360 ms) — consider short QT syndrome (ESC 2022: on QTc alone at <= 320 ms; at <= 360 ms with a pathogenic variant, family history or survived VT/VF).`,
      suggestedAction:
        'Repeat and manually verify the ECG, exclude reversible causes, take a personal and family history, and discuss with cardiology.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing QTc input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide QT interval, heart rate, sex, and QT-drug status.'
    });
  }
  return flags;
}
