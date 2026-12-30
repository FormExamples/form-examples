// Types, defaults, and display labels for Paediatric eGFR Calculator (Bedside Schwartz Equation).

export const BAND_LABELS = {
  "kdigo-g1-normal-paediatric": "G1 Normal (>=90)",
  "kdigo-g2-mildly-decreased": "G2 Mildly Decreased (60\u201389)",
  "kdigo-g3-moderate-ckd": "G3 Moderate CKD (30\u201359)",
  "kdigo-g4-g5-severe-ckd": "G4\u2013G5 Severe CKD (<30)"
};

export const BAND_SEVERITIES = {
  "kdigo-g1-normal-paediatric": "risk-low",
  "kdigo-g2-mildly-decreased": "risk-low",
  "kdigo-g3-moderate-ckd": "risk-moderate",
  "kdigo-g4-g5-severe-ckd": "risk-high"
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
  "renal": {
    "heightCm": null,
    "serumCreatinineUmolL": null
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
