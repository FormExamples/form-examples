// Types, defaults, and display labels for Acute Gout Clinical Diagnostic Rule (Janssens).

export const BAND_LABELS = {
  "low-probability-gout": "Low Probability (<=4.0)",
  "intermediate-consider-aspiration": "Intermediate (4.5\u20137.5) \u2014 Aspirate",
  "high-probability-gout": "High Probability (>=8.0)"
};

export const BAND_SEVERITIES = {
  "low-probability-gout": "risk-low",
  "intermediate-consider-aspiration": "risk-moderate",
  "high-probability-gout": "risk-high"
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
  "gout": {
    "maleSex": "",
    "previousAttack": "",
    "onsetWithin1Day": "",
    "jointRedness": "",
    "firstMtpJoint": "",
    "hypertensionOrCvd": "",
    "uricAcidHigh": ""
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
