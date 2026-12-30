// Types, defaults, and display labels for ORBIT-AF Bleeding Risk Score.

export const BAND_LABELS = {
  "low-bleeding-risk": "Low Risk (0\u20132)",
  "medium-bleeding-risk": "Medium Risk (3)",
  "high-bleeding-risk": "High Risk (4\u20137)"
};

export const BAND_SEVERITIES = {
  "low-bleeding-risk": "risk-low",
  "medium-bleeding-risk": "risk-moderate",
  "high-bleeding-risk": "risk-high"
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
  "orbit": {
    "olderAge75": "",
    "reducedHbAnaemia": "",
    "bleedingHistory": "",
    "insufficientKidney": "",
    "antiplateletTherapy": ""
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
