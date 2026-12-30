// Types, defaults, and display labels for Carboplatin Calvert Formula AUC Dosing Calculator.

export const BAND_LABELS = {
  "standard-calvert-dose": "Standard Calvert Dose",
  "capped-at-gfr-125-limit": "Capped at GFR 125 mL/min",
  "severe-renal-hold-review": "Severe Renal Hold (GFR <20)"
};

export const BAND_SEVERITIES = {
  "standard-calvert-dose": "risk-low",
  "capped-at-gfr-125-limit": "risk-moderate",
  "severe-renal-hold-review": "risk-high"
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
  "chemo": {
    "targetAuc": null,
    "gfrMlMin": null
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
