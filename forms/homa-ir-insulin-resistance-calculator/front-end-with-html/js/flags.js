export function detectFlaggedIssues(_data, ev, _riskBand) {
  const flags = [];
  if (ev.fastingConfirmed === 'no') {
    flags.push({
      id: 'F-HOMA-FAST-001',
      category: 'non-fasting-invalid',
      priority: 'high',
      description: 'Sample not confirmed >= 8 hours fasting — post-prandial insulin surges invalidate HOMA-IR.',
      suggestedAction: 'Repeat paired glucose and insulin strictly after an 8–12 hour overnight fast.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing HOMA-IR input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide fasting glucose (mmol/L), fasting insulin (µU/mL), and fasting confirmation.'
    });
  }
  return flags;
}
