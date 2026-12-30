// Types, defaults, and display labels for IV Infusion Pump Rate (mL/hr) & mcg/kg/min Calculator.

export const BAND_LABELS = {
  "standard-infusion-rate": "Standard Infusion Rate",
  "high-alert-double-check-required": "High-Alert \u2014 Two-Clinician Check Required"
};

export const BAND_SEVERITIES = {
  "standard-infusion-rate": "risk-low",
  "high-alert-double-check-required": "risk-high"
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
  "infusion": {
    "weightKg": null,
    "targetMcgKgMin": null,
    "drugAmountMg": null,
    "diluentVolumeMl": null,
    "isVasopressorOrHighAlert": ""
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
