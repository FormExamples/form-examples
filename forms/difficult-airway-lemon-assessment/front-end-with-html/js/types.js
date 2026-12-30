// Types, defaults, and display labels for LEMON & Mallampati Difficult Airway Assessment.

export const BAND_LABELS = {
  "low-difficult-airway-risk": "Low Risk (0\u20131)",
  "moderate-difficult-airway-risk": "Moderate Risk (2\u20134)",
  "high-difficult-airway-risk": "High Risk (>=5)"
};

export const BAND_SEVERITIES = {
  "low-difficult-airway-risk": "risk-low",
  "moderate-difficult-airway-risk": "risk-moderate",
  "high-difficult-airway-risk": "risk-high"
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
  "airway": {
    "lookExternally": "",
    "evaluate332": "",
    "mallampatiClass": "",
    "obstructionObesity": "",
    "neckMobility": ""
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
