// Types, defaults, and display labels for PHQ-9 Patient Health Questionnaire (Depression Severity).

export const BAND_LABELS = {
  "minimal-depression": "Minimal (0\u20134)",
  "mild-depression": "Mild (5\u20139)",
  "moderate-depression": "Moderate (10\u201314)",
  "moderately-severe-depression": "Moderately Severe (15\u201319)",
  "severe-depression": "Severe (20\u201327)"
};

export const BAND_SEVERITIES = {
  "minimal-depression": "risk-low",
  "mild-depression": "risk-low",
  "moderate-depression": "risk-moderate",
  "moderately-severe-depression": "risk-high",
  "severe-depression": "risk-high"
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
  "phq": {
    "q1Anhedonia": "",
    "q2DepressedMood": "",
    "q3Sleep": "",
    "q4Fatigue": "",
    "q5Appetite": "",
    "q6Guilt": "",
    "q7Concentration": "",
    "q8Psychomotor": "",
    "q9SelfHarm": ""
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
