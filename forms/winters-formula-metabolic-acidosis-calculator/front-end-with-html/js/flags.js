export function detectFlaggedIssues(_data, ev, riskBand) {
  const flags = [];
  if (riskBand === 'concomitant-respiratory-acidosis') {
    flags.push({
      id: 'F-WINT-VENT-001',
      category: 'ventilatory-failure-alert',
      priority: 'high',
      description: `Measured PaCO2 (${ev.actualPaco2} mmHg) exceeds Winter's upper limit (${ev.high} mmHg) — inadequate respiratory compensation / impending ventilatory fatigue.`,
      suggestedAction: 'Assess airway, respiratory effort, and need for urgent non-invasive or invasive ventilatory support.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing ABG input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide serum HCO3- (mmol/L) and measured PaCO2 (mmHg).'
    });
  }
  return flags;
}
