export function detectFlaggedIssues(_data, ev, riskBand) {
  const flags = [];
  if (riskBand === 'high-disease-activity') {
    flags.push({
      id: 'F-DAS28-BIO-001',
      category: 'biologic-escalation-threshold',
      priority: 'high',
      description: `DAS28-ESR ${ev.das28} (> 5.1) meets high rheumatoid arthritis disease activity threshold (NICE TA375 biologic eligibility criterion).`,
      suggestedAction: 'Escalate DMARD / biologic therapy per EULAR treat-to-target guidelines and consider bridging corticosteroid.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing DAS28 input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide TJC28, SJC28, ESR (>0), and Patient Global Health VAS.'
    });
  }
  return flags;
}
