// Types, defaults, and display labels for CKD-MBD Calcium-Phosphate Product (Ca × PO₄) Calculator.

export const BAND_LABELS = {
  "within-ckd-mbd-targets": "Within CKD-MBD Targets",
  "individual-mineral-abnormality": "Individual Ca / PO4 Out of Target",
  "high-vascular-calcification-risk": "High Calcification Risk (>4.4 mmol\u00b2/L\u00b2)"
};

export const BAND_SEVERITIES = {
  "within-ckd-mbd-targets": "risk-low",
  "individual-mineral-abnormality": "risk-moderate",
  "high-vascular-calcification-risk": "risk-high"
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
  "mbd": {
    "correctedCalciumMmolL": null,
    "serumPhosphateMmolL": null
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
