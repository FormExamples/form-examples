// Types, defaults, and display labels for 4Ts Score for Heparin-Induced Thrombocytopenia (HIT).

export const BAND_LABELS = {
  "low-probability": "Low Probability (0\u20133)",
  "intermediate-probability": "Intermediate Probability (4\u20135)",
  "high-probability": "High Probability (6\u20138)"
};

export const BAND_SEVERITIES = {
  "low-probability": "risk-low",
  "intermediate-probability": "risk-moderate",
  "high-probability": "risk-high"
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
  "fourTs": {
    "thrombocytopenia": "",
    "timing": "",
    "thrombosis": "",
    "otherCauses": ""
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
