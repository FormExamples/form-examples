// Types, defaults, and display labels for Westley Croup Severity Score.

export const BAND_LABELS = {
  "mild-croup": "Mild Croup (0\u20132)",
  "moderate-croup": "Moderate Croup (3\u20135)",
  "severe-croup": "Severe Croup (6\u201311)",
  "impending-respiratory-failure": "Impending Respiratory Failure (12\u201317 or danger sign)"
};

export const BAND_SEVERITIES = {
  "mild-croup": "risk-low",
  "moderate-croup": "risk-moderate",
  "severe-croup": "risk-high",
  "impending-respiratory-failure": "risk-high"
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
  "croup": {
    "stridor": "",
    "retractions": "",
    "airEntry": "",
    "cyanosis": "",
    "consciousness": ""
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
