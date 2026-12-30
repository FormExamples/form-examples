export function detectFlaggedIssues(_data, ev, _riskBand) {
  const flags = [];
  if (ev.highAlert === 'yes') {
    flags.push({
      id: 'F-INF-HA-001',
      category: 'smart-pump-double-check',
      priority: 'high',
      description: 'Vasopressor / high-alert continuous infusion — independent two-clinician calculation and smart-pump DERS guardrail verification mandatory.',
      suggestedAction: 'Confirm central venous access (or validated dilute peripheral protocol), dedicated lumen, and smart-pump drug library limits.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing IV infusion input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide weight (kg), target mcg/kg/min, total drug (mg), diluent volume (mL), and high-alert status.'
    });
  }
  return flags;
}
