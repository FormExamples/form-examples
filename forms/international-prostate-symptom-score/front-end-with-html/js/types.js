// Types, defaults, and display labels for International Prostate Symptom Score (IPSS).

export const BAND_LABELS = {
  "mild-luts": "Mild LUTS (0\u20137)",
  "moderate-luts": "Moderate LUTS (8\u201319)",
  "severe-luts": "Severe LUTS (20\u201335)"
};

export const BAND_SEVERITIES = {
  "mild-luts": "risk-low",
  "moderate-luts": "risk-moderate",
  "severe-luts": "risk-high"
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
  "ipss": {
    "q1IncompleteEmptying": "",
    "q2Frequency": "",
    "q3Intermittency": "",
    "q4Urgency": "",
    "q5WeakStream": "",
    "q6Straining": "",
    "q7Nocturia": "",
    "q8QualityOfLife": ""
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
