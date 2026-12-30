// Types, defaults, and display labels for Estimated Due Date (Naegele's Rule) & Gestational Age Calculator.

export const BAND_LABELS = {
  "first-trimester": "First Trimester (<14w)",
  "second-trimester": "Second Trimester (14\u201327w)",
  "third-trimester": "Third Trimester (28\u201336w)",
  "term-pregnancy": "Term (37\u201340w)",
  "post-term-induction-review": "Late / Post-Term (>=41w)"
};

export const BAND_SEVERITIES = {
  "first-trimester": "risk-low",
  "second-trimester": "risk-low",
  "third-trimester": "risk-low",
  "term-pregnancy": "risk-low",
  "post-term-induction-review": "risk-high"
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
  "dating": {
    "lmpDate": "",
    "referenceDate": "",
    "cycleLengthDays": null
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
