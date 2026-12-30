export function detectFlaggedIssues(_data, ev, _riskBand) {

  const flags = [];
  if (ev.totalScore >= 5) {
    flags.push({
      id: "F-CCI-HIGH-001",
      category: "high-mortality-burden",
      priority: "high",
      description: "Age-adjusted Charlson Comorbidity Index >= 5 predicts <= 21% estimated 10-year survival.",
      suggestedAction: "Incorporate comorbidity prognosis into shared decision-making and advance care planning."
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
