export function detectFlaggedIssues(_data, ev, _riskBand) {

  const flags = [];
  if (ev.totalScore >= 25) {
    flags.push({
      id: "F-COWS-SEV-001",
      category: "severe-opioid-withdrawal",
      priority: "high",
      description: "Moderately severe or severe opioid withdrawal (COWS >= 25).",
      suggestedAction: "Initiate urgent opioid agonist treatment and monitor hydration, electrolytes, and vital signs."
    });
  }
  if (ev.totalScore >= 13 && ev.totalScore < 25) {
    flags.push({
      id: "F-COWS-INDUCT-001",
      category: "buprenorphine-window",
      priority: "medium",
      description: "Moderate withdrawal (COWS 13\u201324) \u2014 standard buprenorphine induction threshold reached.",
      suggestedAction: "Confirm last opioid type/timing (especially methadone/fentanyl) before initiating buprenorphine."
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
