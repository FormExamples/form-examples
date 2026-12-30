// Types, defaults, and display labels for Pregnancy Ultrasound Test Result.

export const BAND_LABELS = {
  "normal": "Normal",
  "abnormal": "Abnormal",
  "critical": "Critical",
  "inconclusive": "Inconclusive"
};

export const BAND_SEVERITIES = {
  "normal": "risk-low",
  "abnormal": "risk-moderate",
  "critical": "risk-high",
  "inconclusive": "risk-moderate"
};

export function emptyAssessment() {
  return {
  "originatingRequestReference": "",
  "reportStatus": "",
  "performedDate": "",
  "reportedDate": "",
  "scanType": "",
  "gestationWeeks": null,
  "fetalCount": null,
  "scanAdequacy": "",
  "clinicalHistory": "",
  "ectopicPregnancy": false,
  "absentCardiacActivity": false,
  "vasaPraevia": false,
  "absentReversedDoppler": false,
  "placentaPraevia": false,
  "fetalGrowthRestriction": false,
  "structuralAnomaly": false,
  "oligohydramnios": false,
  "shortenedCervix": false,
  "breechPresentation": false,
  "findingsNarrative": "",
  "impression": "",
  "reportingCategory": "",
  "recommendedFollowUp": "",
  "criticalResultCommunicated": false,
  "reportedTo": ""
};
}

export function bandLabel(band, complete = true) {
  if (!band) return 'Incomplete';
  const label = BAND_LABELS[band] || band;
  return complete ? label : `${label} (provisional)`;
}

export function bandClass(band) {
  if (!band) return 'risk-moderate';
  return BAND_SEVERITIES[band] || 'risk-moderate';
}

export function priorityLabel(p) {
  if (p === 'critical') return 'Critical';
  if (p === 'high') return 'High';
  if (p === 'medium') return 'Medium';
  return 'Low';
}
