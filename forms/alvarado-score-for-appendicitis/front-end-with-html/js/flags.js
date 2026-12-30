export function detectFlaggedIssues(data, ev, _riskBand) {
  const d = data || {};
  const signs = d.signs || {};
  const flags = [];
  if (ev.totalScore >= 7) {
    flags.push({
      id: "F-ALV-SURG-001",
      category: "urgent-surgical-review",
      priority: "high",
      description: "Alvarado score >= 7 \u2014 high likelihood of acute appendicitis.",
      suggestedAction: "Refer urgently to general surgery, keep nil-by-mouth, provide IV analgesia/fluids, and evaluate for perforation/sepsis."
    });
  }
  if (signs.reboundTenderness === 'yes' && signs.elevatedTemperature === 'yes') {
    flags.push({
      id: "F-ALV-PERIT-001",
      category: "peritoneal-irritation",
      priority: "medium",
      description: "Rebound tenderness with fever \u2014 screen for perforated appendicitis or localized peritonitis.",
      suggestedAction: "Check lactate, inflammatory markers, and expedite senior surgical assessment."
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
