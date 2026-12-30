// Types, defaults, and display labels for Simplified PESI (sPESI) Score for Pulmonary Embolism.

export const BAND_LABELS = {
  "low-risk": "Low Risk (sPESI = 0)",
  "high-risk": "High Risk (sPESI >= 1)"
};

export const BAND_SEVERITIES = {
  "low-risk": "risk-low",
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
  "spesi": {
    "ageOver80": "",
    "historyOfCancer": "",
    "chronicCardiopulmonaryDisease": "",
    "heartRate110OrMore": "",
    "systolicBpUnder100": "",
    "spo2Under90": ""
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
