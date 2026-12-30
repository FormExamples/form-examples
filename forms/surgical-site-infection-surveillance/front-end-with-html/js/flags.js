export function detectFlaggedIssues(data, ev, _riskBand) {
  const d = data || {};
  const ssi = d.ssi || {};
  const flags = [];
  if (ssi.prostheticImplantPresent === 'yes' && ev.totalScore >= 2) {
    flags.push({
      id: "F-SSI-IMP-001",
      category: "prosthetic-infection-alert",
      priority: "high",
      description: "Suspected surgical site infection involving a prosthetic implant \u2014 high risk of deep periprosthetic infection.",
      suggestedAction: "Avoid blind oral antibiotics before surgical/microbiology sampling; arrange urgent consultant surgical review."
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
