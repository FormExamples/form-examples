// Types, defaults, and display labels for GAD-7 Generalized Anxiety Disorder Scale.

export const BAND_LABELS = {
  "minimal-anxiety": "Minimal (0\u20134)",
  "mild-anxiety": "Mild (5\u20139)",
  "moderate-anxiety": "Moderate (10\u201314)",
  "severe-anxiety": "Severe (15\u201321)"
};

export const BAND_SEVERITIES = {
  "minimal-anxiety": "risk-low",
  "mild-anxiety": "risk-low",
  "moderate-anxiety": "risk-moderate",
  "severe-anxiety": "risk-high"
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
  "gad": {
    "q1Nervous": "",
    "q2UncontrollableWorry": "",
    "q3ExcessiveWorry": "",
    "q4TroubleRelaxing": "",
    "q5Restless": "",
    "q6Irritable": "",
    "q7Afraid": ""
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
