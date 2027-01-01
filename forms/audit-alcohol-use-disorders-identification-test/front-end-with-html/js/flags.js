export function detectFlaggedIssues(_data, ev, _riskBand) {
  const flags = [];
  if (ev.dependenceIndicated) {
    flags.push({
      id: "F-AUD-DEP-001",
      category: "withdrawal-safety-warning",
      priority: "high",
      description: "Dependence indicators present (AUDIT >= 20, items 4–6 sum >= 4, or a weekly or daily answer on items 4–6) — high risk of alcohol withdrawal syndrome.",
      suggestedAction: "Advise against abrupt unsupervised alcohol cessation; arrange medically assisted detoxification and thiamine supplementation."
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
