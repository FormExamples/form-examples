import type { AssessmentData, FiredRule } from './types.js';

// Bedside Blood Transfusion Administration Safety & Reaction rules (BSH / SHOT).
export function evaluateTransfusion(data: Partial<AssessmentData>) {
  const d = data || {};
  const chk = d.checks || ({} as Partial<AssessmentData['checks']>);
  const obs = d.monitoring || ({} as Partial<AssessmentData['monitoring']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const requiredChecks: [keyof AssessmentData['checks'], string, string][] = [
    ['twoPersonIdVerified', 'R-BT-ID', 'two-person bedside patient identity & wristband match'],
    [
      'bloodGroupCompatibilityChecked',
      'R-BT-ABO',
      'ABO/RhD compatibility & unit donation number match'
    ],
    ['expiryAndVisualIntegrityOk', 'R-BT-EXP', 'unit expiry date & visual integrity check'],
    [
      'specialRequirementsChecked',
      'R-BT-SPEC',
      'special requirements (irradiated / CMV-negative / HbS-neg) check'
    ],
    ['informedConsentDocumented', 'R-BT-CONS', 'patient consent for transfusion documented']
  ];
  const ident = d.identification || ({} as Partial<AssessmentData['identification']>);
  if (!String(ident.componentType ?? '').trim()) missingItems.push('blood component type');
  if (!String(ident.unitDonationNumber ?? '').trim()) missingItems.push('unit donation number');

  let checksFailed = 0;
  let monitoringGaps = 0;
  for (const [k, rid, lbl] of requiredChecks) {
    if (!chk[k]) missingItems.push(lbl);
    else if (chk[k] === 'no') {
      checksFailed += 1;
      firedRules.push({
        id: rid,
        instrument: 'bedside-check',
        points: 3,
        band: 'do-not-transfuse',
        category: 'safety-check-failed',
        description: `Failed bedside safety check: ${lbl}.`
      });
    }
  }
  if (!obs.baselineObsRecorded) missingItems.push('pre-transfusion baseline observations');
  else if (obs.baselineObsRecorded === 'no') {
    checksFailed += 1;
    firedRules.push({
      id: 'R-BT-OBS-BASE',
      instrument: 'monitoring',
      points: 2,
      band: 'do-not-transfuse',
      category: 'monitoring',
      description: 'Baseline pre-transfusion observations not recorded.'
    });
  }
  if (!obs.fifteenMinObsRecorded) missingItems.push('15-minute post-start observations');
  else if (obs.fifteenMinObsRecorded === 'no') {
    monitoringGaps += 1;
    firedRules.push({
      id: 'R-BT-OBS-15',
      instrument: 'monitoring',
      points: 2,
      band: 'pause-clinical-review',
      category: 'monitoring',
      description: '15-minute post-start observations not recorded.'
    });
  }
  if (!obs.withinFourHourWindow) missingItems.push('4-hour administration window');
  else if (obs.withinFourHourWindow === 'no') {
    monitoringGaps += 1;
    firedRules.push({
      id: 'R-BT-4HR',
      instrument: 'monitoring',
      points: 2,
      band: 'pause-clinical-review',
      category: 'monitoring',
      description: 'Transfusion not completed within 4 hours of removal from controlled storage.'
    });
  }
  if (!obs.reactionSeverity) missingItems.push('transfusion reaction assessment');
  else if (obs.reactionSeverity === 'severe-or-anaphylaxis') {
    firedRules.push({
      id: 'R-BT-REAC-SEV',
      instrument: 'reaction',
      points: 5,
      band: 'stop-emergency-reaction',
      category: 'transfusion-reaction',
      description:
        'Severe / life-threatening transfusion reaction suspected (haemolytic, anaphylaxis, TRALI, TACO, or bacterial contamination).'
    });
  } else if (obs.reactionSeverity === 'mild-febrile-allergic') {
    firedRules.push({
      id: 'R-BT-REAC-MILD',
      instrument: 'reaction',
      points: 2,
      band: 'pause-clinical-review',
      category: 'transfusion-reaction',
      description: 'Mild febrile or urticarial transfusion reaction recorded.'
    });
  }
  return {
    checksFailed,
    monitoringGaps,
    reactionSeverity: obs.reactionSeverity,
    fifteenMinObsRecorded: obs.fifteenMinObsRecorded,
    withinFourHourWindow: obs.withinFourHourWindow,
    firedRules,
    missingItems
  };
}
