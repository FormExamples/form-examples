// Types, defaults, and display labels for Morse Fall Scale (Inpatient Fall Risk).

export const BAND_LABELS = {
  "low-fall-risk": "Low Fall Risk (0\u201324)",
  "moderate-fall-risk": "Moderate Fall Risk (25\u201344)",
  "high-fall-risk": "High Fall Risk (>=45)"
};

export const BAND_SEVERITIES = {
  "low-fall-risk": "risk-low",
  "moderate-fall-risk": "risk-moderate",
  "high-fall-risk": "risk-high"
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
  "mfs": {
    "historyOfFalling": "",
    "secondaryDiagnosis": "",
    "ambulatoryAid": "",
    "ivOrHeparinLock": "",
    "gait": "",
    "mentalStatus": ""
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
