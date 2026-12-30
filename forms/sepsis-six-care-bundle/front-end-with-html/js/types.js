// Types, defaults, and display labels for Sepsis Six 1-Hour Care Bundle.

export const BAND_LABELS = {
  "bundle-complete": "Bundle Complete (6/6)",
  "bundle-incomplete-urgent": "Incomplete \u2014 Urgent (4\u20135/6)",
  "bundle-breach-critical": "Critical Breach (<4/6)"
};

export const BAND_SEVERITIES = {
  "bundle-complete": "risk-low",
  "bundle-incomplete-urgent": "risk-moderate",
  "bundle-breach-critical": "risk-high"
};

export function emptyAssessment() {
  return {
  "context": {
    "clinicianName": "",
    "clinicianRole": "",
    "assessedAt": "",
    "careSetting": ""
  },
  "identification": {
    "patientIdentifier": ""
  },
  "bundle": {
    "oxygenGiven": "",
    "bloodCulturesTaken": "",
    "ivAntibioticsGiven": "",
    "ivFluidsStarted": "",
    "lactateMeasured": "",
    "urineOutputMonitored": ""
  },
  "note": {
    "clinicalNotes": ""
  }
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
