// Types, defaults, and display labels for QTc Interval Calculator (Fridericia & Bazett).

export const BAND_LABELS = {
  "normal-qtc": "Normal QTc",
  "prolonged-qtc": "Prolonged QTc",
  "critical-tdp-risk": "Critical TdP Risk (>=500 ms)"
};

export const BAND_SEVERITIES = {
  "normal-qtc": "risk-low",
  "prolonged-qtc": "risk-moderate",
  "critical-tdp-risk": "risk-high"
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
  "ecg": {
    "qtMs": null,
    "heartRateBpm": null,
    "sex": "",
    "qtProlongingMeds": ""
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
