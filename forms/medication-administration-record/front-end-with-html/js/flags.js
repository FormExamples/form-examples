export function detectFlaggedIssues(data, ev, _riskBand) {
  const d = data || {};
  const mar = d.mar || {};
  const flags = [];
  if (mar.administrationStatus === 'omitted-critical-dose') {
    flags.push({
      id: "F-MAR-OMIT-001",
      category: "omitted-critical-medicine",
      priority: "high",
      description: "Omitted critical medication dose (NHS Never Event / Patient Safety Alert risk).",
      suggestedAction: "Notify prescriber and ward pharmacist immediately to prevent patient harm."
    });
  }
  if (mar.highAlertDoubleChecked === 'missing-double-check' || mar.fiveRightsVerified === 'no' || mar.allergyChecked === 'no') {
    flags.push({
      id: "F-MAR-HA-001",
      category: "high-alert-double-check-missing",
      priority: "high",
      description: "Missing Five Rights, allergy check, or high-alert independent double-check.",
      suggestedAction: "STOP administration and complete mandatory verification with a second registered practitioner."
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
