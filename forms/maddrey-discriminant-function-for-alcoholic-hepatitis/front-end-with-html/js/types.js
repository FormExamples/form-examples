// Types, defaults, and display labels for Maddrey's Discriminant Function for Alcoholic Hepatitis.

export const BAND_LABELS = {
  "non-severe-alcoholic-hepatitis": "Non-Severe (mDF < 32)",
  "severe-alcoholic-hepatitis": "Severe Alcoholic Hepatitis (mDF >= 32)"
};

export const BAND_SEVERITIES = {
  "non-severe-alcoholic-hepatitis": "risk-low",
  "severe-alcoholic-hepatitis": "risk-high"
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
    "patientPtSec": null,
    "controlPtSec": null,
    "bilirubinUmolL": null,
    "infectionScreened": ""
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
