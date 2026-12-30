// Types, defaults, and display labels for FLACC Paediatric Pain Scale.

export const BAND_LABELS = {
  "relaxed-comfortable": "Relaxed / Comfortable (0)",
  "mild-discomfort": "Mild Discomfort (1\u20133)",
  "moderate-pain": "Moderate Pain (4\u20136)",
  "severe-discomfort": "Severe Pain (7\u201310)"
};

export const BAND_SEVERITIES = {
  "relaxed-comfortable": "risk-low",
  "mild-discomfort": "risk-low",
  "moderate-pain": "risk-moderate",
  "severe-discomfort": "risk-high"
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
  "flacc": {
    "face": "",
    "legs": "",
    "activity": "",
    "cry": "",
    "consolability": ""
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
