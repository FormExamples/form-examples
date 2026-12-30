// Types, defaults, and display labels for FIB-4 Index for Liver Fibrosis.

export const BAND_LABELS = {
  "low-risk-fibrosis": "Low Risk (<1.30 / <2.00)",
  "indeterminate": "Indeterminate (1.30/2.00\u20132.67)",
  "high-risk-fibrosis": "High Risk (>2.67)"
};

export const BAND_SEVERITIES = {
  "low-risk-fibrosis": "risk-low",
  "indeterminate": "risk-moderate",
  "high-risk-fibrosis": "risk-high"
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
  "labs": {
    "ageYears": null,
    "astUL": null,
    "altUL": null,
    "platelets10e9L": null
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
