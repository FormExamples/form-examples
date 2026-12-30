// Types, defaults, and display labels for Paediatric Weight-Based Dose & Liquid Volume Calculator.

export const BAND_LABELS = {
  "weight-based-dose-ready": "Weight-Based Dose Ready",
  "capped-at-adult-maximum": "Capped at Adult Maximum Dose"
};

export const BAND_SEVERITIES = {
  "weight-based-dose-ready": "risk-low",
  "capped-at-adult-maximum": "risk-high"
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
  "dose": {
    "weightKg": null,
    "mgPerKgPerDay": null,
    "dosesPerDay": null,
    "adultMaxSingleDoseMg": null,
    "suspensionMgPer5Ml": null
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
