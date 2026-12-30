// Types, defaults, and display labels for Modified Aldrete Post-Anaesthesia Recovery Score.

export const BAND_LABELS = {
  "ready-for-pacu-discharge": "Ready for Discharge (9\u201310)",
  "continue-pacu-monitoring": "Continue PACU Monitoring (7\u20138)",
  "urgent-anaesthetic-review": "Urgent Anaesthetic Review (0\u20136)"
};

export const BAND_SEVERITIES = {
  "ready-for-pacu-discharge": "risk-low",
  "continue-pacu-monitoring": "risk-moderate",
  "urgent-anaesthetic-review": "risk-high"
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
  "rec": {
    "activity": "",
    "respiration": "",
    "circulation": "",
    "consciousness": "",
    "oxygenSaturation": ""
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
