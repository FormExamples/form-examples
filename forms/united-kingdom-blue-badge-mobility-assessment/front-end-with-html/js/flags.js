export function detectFlaggedIssues(data, ev, _riskBand) {
  const d = data || {};
  const bb = d.bb || {};
  const flags = [];
  if (bb.nonVisibleDisability === 'yes') {
    flags.push({
      id: "F-BB-HID-001",
      category: "hidden-disability-evidence",
      priority: "low",
      description: "Non-visible (hidden) disability pathway invoked (2019 DfT guidance expansion).",
      suggestedAction: "Ensure supporting clinical/specialist evidence focuses on journey-specific overwhelming distress or risk of serious harm rather than diagnosis label alone."
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
