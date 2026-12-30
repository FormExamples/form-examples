// Types, defaults, and display labels for BASDAI — Bath Ankylosing Spondylitis Disease Activity Index.

export const BAND_LABELS = {
  "low-disease-activity": "Low Activity (<4.0)",
  "active-disease-biologic-threshold": "Active Disease (4.0\u20136.9)",
  "severe-disease-activity": "Severe Activity (>=7.0)"
};

export const BAND_SEVERITIES = {
  "low-disease-activity": "risk-low",
  "active-disease-biologic-threshold": "risk-moderate",
  "severe-disease-activity": "risk-high"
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
  "basdai": {
    "q1Fatigue": null,
    "q2SpinalPain": null,
    "q3PeripheralPain": null,
    "q4Enthesitis": null,
    "q5StiffnessSeverity": null,
    "q6StiffnessDuration": null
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
