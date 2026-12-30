// Types, defaults, and display labels for Critical-Care Pain Observation Tool (CPOT).

export const BAND_LABELS = {
  "no-significant-pain": "No Significant Pain (0\u20132)",
  "significant-pain": "Significant Pain (3\u20134)",
  "severe-pain": "Severe Pain (5\u20138)"
};

export const BAND_SEVERITIES = {
  "no-significant-pain": "risk-low",
  "significant-pain": "risk-moderate",
  "severe-pain": "risk-high"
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
  "cpot": {
    "facialExpression": "",
    "bodyMovements": "",
    "muscleTension": "",
    "ventilatorOrVocalization": ""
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
