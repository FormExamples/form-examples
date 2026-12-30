// Types, defaults, and display labels for FINDRISC Type 2 Diabetes Risk Score.

export const BAND_LABELS = {
  "low-risk": "Low Risk (<7)",
  "slightly-elevated": "Slightly Elevated (7\u201311)",
  "moderate-risk": "Moderate Risk (12\u201314)",
  "high-risk": "High Risk (15\u201320)",
  "very-high-risk": "Very High Risk (>20)"
};

export const BAND_SEVERITIES = {
  "low-risk": "risk-low",
  "slightly-elevated": "risk-low",
  "moderate-risk": "risk-moderate",
  "high-risk": "risk-high",
  "very-high-risk": "risk-high"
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
  "findrisc": {
    "ageBand": "",
    "bmiBand": "",
    "waistBand": "",
    "dailyActivity30Min": "",
    "dailyFruitVeg": "",
    "antihypertensiveMeds": "",
    "historyHighGlucose": "",
    "familyHistoryDiabetes": ""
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
