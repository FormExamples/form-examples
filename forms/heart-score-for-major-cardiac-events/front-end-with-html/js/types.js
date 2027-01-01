// Types, defaults, and display labels for HEART Score for Major Cardiac Events.

export const BAND_LABELS = {
  "low-risk": "Low Risk (0\u20133)",
  "moderate-risk": "Moderate Risk (4–6, or raised troponin / ST deviation)",
  "high-risk": "High Risk (7\u201310)"
};

export const BAND_SEVERITIES = {
  "low-risk": "risk-low",
  "moderate-risk": "risk-moderate",
  "high-risk": "risk-high"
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
  "heart": {
    "history": "",
    "ecg": "",
    "ageBand": "",
    "riskFactors": "",
    "troponin": ""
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
