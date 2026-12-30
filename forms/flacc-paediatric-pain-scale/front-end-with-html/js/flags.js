export function detectFlaggedIssues(_data, ev, _riskBand) {

  const flags = [];
  if (ev.totalScore >= 7) {
    flags.push({
      id: "F-FLACC-SEV-001",
      category: "severe-paediatric-pain",
      priority: "high",
      description: "Severe paediatric pain recorded (FLACC >= 7).",
      suggestedAction: "Provide immediate analgesia and senior paediatric review, and reassess within 15\u201330 minutes."
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
