export function detectFlaggedIssues(_data, ev, _riskBand) {

  const flags = [];
  if (ev.totalScore >= 10) {
    flags.push({
      id: "F-GAD7-MOD-001",
      category: "clinical-threshold-met",
      priority: "medium",
      description: "GAD-7 >= 10 meets validated threshold (sensitivity 89%, specificity 82%) for generalized anxiety disorder.",
      suggestedAction: "Conduct full anxiety/comorbid depression assessment (PHQ-9) and discuss stepped-care therapy."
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
