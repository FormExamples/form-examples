// Types, defaults, and display labels for Newborn Postnatal Weight-Loss Percentage Calculator.

export const BAND_LABELS = {
  "expected-physiological-range": "Expected Range (<7.0%)",
  "borderline-feeding-review-7-to-9-9": "Feeding Review (7.0\u20139.9%)",
  "significant-weight-loss-10-to-11-9": "Significant Loss (10.0\u201311.9%)",
  "critical-weight-loss-12-plus": "Critical Weight Loss (>=12.0%)"
};

export const BAND_SEVERITIES = {
  "expected-physiological-range": "risk-low",
  "borderline-feeding-review-7-to-9-9": "risk-moderate",
  "significant-weight-loss-10-to-11-9": "risk-high",
  "critical-weight-loss-12-plus": "risk-high"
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
  "neonate": {
    "birthWeightGrams": null,
    "currentWeightGrams": null,
    "postnatalAgeDays": null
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
