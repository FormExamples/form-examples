// Types, defaults, and display labels for Preterm Infant Corrected Gestational Age Calculator.

export const BAND_LABELS = {
  "term-no-adjustment-needed": "Term (>=37w) \u2014 No Adjustment",
  "moderate-late-preterm-adjust-to-1y": "Preterm (32\u201336w) \u2014 Adjust to 1 Yr",
  "very-or-extremely-preterm-adjust-to-2y": "Very/Extreme Preterm (<32w) \u2014 Adjust to 2 Yrs"
};

export const BAND_SEVERITIES = {
  "term-no-adjustment-needed": "risk-low",
  "moderate-late-preterm-adjust-to-1y": "risk-moderate",
  "very-or-extremely-preterm-adjust-to-2y": "risk-high"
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
  "preterm": {
    "chronologicalAgeWeeks": null,
    "gestationAtBirthWeeks": null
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
