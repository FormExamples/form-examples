// Types, defaults, and display labels for HOMA-IR Insulin Resistance Calculator.

export const BAND_LABELS = {
  "normal-insulin-sensitivity": "Normal Sensitivity (<1.9)",
  "early-insulin-resistance": "Early Resistance (1.9\u20132.89)",
  "significant-insulin-resistance": "Significant Resistance (>=2.9)",
  "non-fasting-repeat-required": "Invalid \u2014 Non-Fasting Sample"
};

export const BAND_SEVERITIES = {
  "normal-insulin-sensitivity": "risk-low",
  "early-insulin-resistance": "risk-moderate",
  "significant-insulin-resistance": "risk-high",
  "non-fasting-repeat-required": "risk-high"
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
  "metabolic": {
    "fastingGlucoseMmolL": null,
    "fastingInsulinMuL": null,
    "fastingConfirmed": ""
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
