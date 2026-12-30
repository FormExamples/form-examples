export function detectFlaggedIssues(_data, ev, _riskBand) {

  const flags = [];
  if (ev.totalScore >= 2) {
    flags.push({
      id: "F-RCRI-TROP-001",
      category: "troponin-surveillance",
      priority: "high",
      description: "RCRI >= 2 carries >= 10% 30-day perioperative MACE risk (Duceppe/CCS).",
      suggestedAction: "Order preoperative BNP/NT-proBNP and daily postoperative high-sensitivity troponin for 48\u201372 hours."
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
