// Types, defaults, and display labels for Alvarado Score for Acute Appendicitis (MANTRELS).

export const BAND_LABELS = {
  "low-probability": "Low Probability (0\u20134)",
  "equivocal": "Equivocal (5\u20136)",
  "high-probability": "High Probability (7\u201310)"
};

export const BAND_SEVERITIES = {
  "low-probability": "risk-low",
  "equivocal": "risk-moderate",
  "high-probability": "risk-high"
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
  "symptoms": {
    "migrationOfPain": "",
    "anorexia": "",
    "nauseaOrVomiting": ""
  },
  "signs": {
    "rlqTenderness": "",
    "reboundTenderness": "",
    "elevatedTemperature": ""
  },
  "labs": {
    "leukocytosis": "",
    "leftShift": ""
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
