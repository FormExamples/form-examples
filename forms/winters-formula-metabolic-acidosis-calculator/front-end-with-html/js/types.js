// Types, defaults, and display labels for Winter's Formula Calculator for Metabolic Acidosis.

export const BAND_LABELS = {
  "appropriate-respiratory-compensation": "Appropriate Compensation",
  "concomitant-respiratory-alkalosis": "Mixed \u2014 Respiratory Alkalosis",
  "concomitant-respiratory-acidosis": "Mixed \u2014 Respiratory Acidosis"
};

export const BAND_SEVERITIES = {
  "appropriate-respiratory-compensation": "risk-low",
  "concomitant-respiratory-alkalosis": "risk-moderate",
  "concomitant-respiratory-acidosis": "risk-high"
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
  "abg": {
    "bicarbonateMmolL": null,
    "actualPaco2MmHg": null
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
