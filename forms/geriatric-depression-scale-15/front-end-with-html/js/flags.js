export function detectFlaggedIssues(data, ev, _riskBand) {
  const d = data || {};
  const gds = d.gds || {};
  const flags = [];
  if (gds.q12FeelWorthless === 'yes' || gds.q14Hopeless === 'yes') {
    flags.push({
      id: "F-GDS-HOPE-001",
      category: "hopelessness-worthlessness",
      priority: "high",
      description: "Endorses worthlessness (Q12) or hopelessness (Q14) \u2014 elevated late-life suicide risk indicator.",
      suggestedAction: "Directly assess suicidal thoughts/intent and safety supports during this encounter."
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
