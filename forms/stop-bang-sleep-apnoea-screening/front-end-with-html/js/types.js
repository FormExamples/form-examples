// Types, defaults, and display labels for STOP-BANG Sleep Apnoea Screening Questionnaire.

export const BAND_LABELS = {
  "low-risk-osa": "Low Risk (0\u20132)",
  "intermediate-risk-osa": "Intermediate Risk (3\u20134)",
  "high-risk-osa": "High Risk (5\u20138)"
};

export const BAND_SEVERITIES = {
  "low-risk-osa": "risk-low",
  "intermediate-risk-osa": "risk-moderate",
  "high-risk-osa": "risk-high"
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
  "sb": {
    "snoring": "",
    "tired": "",
    "observedApnoea": "",
    "bloodPressure": "",
    "bmiOver35": "",
    "ageOver50": "",
    "neckOver40": "",
    "maleGender": ""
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
