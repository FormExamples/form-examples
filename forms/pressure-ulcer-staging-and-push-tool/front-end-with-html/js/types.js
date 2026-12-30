// Types, defaults, and display labels for Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool.

export const BAND_LABELS = {
  "mild-or-healing-wound": "Mild / Healing (0\u20134)",
  "moderate-wound-active-care": "Moderate Active Wound (5\u201310)",
  "severe-complex-wound": "Severe / Complex (11\u201317)"
};

export const BAND_SEVERITIES = {
  "mild-or-healing-wound": "risk-low",
  "moderate-wound-active-care": "risk-moderate",
  "severe-complex-wound": "risk-high"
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
  "wound": {
    "npiapStage": "",
    "lengthXWidth": "",
    "exudateAmount": "",
    "tissueType": ""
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
