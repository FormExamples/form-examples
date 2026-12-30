export function detectFlaggedIssues(_data, ev, riskBand) {

  const flags = [];
  if (riskBand === 'unfavourable-ripening-needed') {
    flags.push({
      id: "F-BISHOP-UNFAV-001",
      category: "cervical-ripening-indicated",
      priority: "medium",
      description: "Unfavourable cervix (Bishop <= 5) \u2014 direct oxytocin induction carries increased risk of failed induction.",
      suggestedAction: "Offer pharmacological (PGE2) or mechanical cervical ripening per NICE NG207 and review uterine-scar status."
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
