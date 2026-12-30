// Types, defaults, and display labels for PASI — Psoriasis Area and Severity Index.

export const BAND_LABELS = {
  "mild-psoriasis": "Mild (<5.0)",
  "moderate-psoriasis": "Moderate (5.0\u20139.9)",
  "severe-psoriasis": "Severe (>=10.0)"
};

export const BAND_SEVERITIES = {
  "mild-psoriasis": "risk-low",
  "moderate-psoriasis": "risk-moderate",
  "severe-psoriasis": "risk-high"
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
  "pasi": {
    "headArea": null,
    "headSeveritySum": null,
    "upperArea": null,
    "upperSeveritySum": null,
    "trunkArea": null,
    "trunkSeveritySum": null,
    "lowerArea": null,
    "lowerSeveritySum": null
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
