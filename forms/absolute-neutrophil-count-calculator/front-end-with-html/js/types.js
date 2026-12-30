// Types, defaults, and display labels for Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator.

export const BAND_LABELS = {
  "normal-anc": "Normal (>=1.5 \u00d710\u2079/L)",
  "mild-neutropenia": "Mild Neutropenia (1.0\u20131.49)",
  "moderate-neutropenia": "Moderate Neutropenia (0.5\u20130.99)",
  "severe-neutropenia": "Severe Neutropenia (<0.5)"
};

export const BAND_SEVERITIES = {
  "normal-anc": "risk-low",
  "mild-neutropenia": "risk-moderate",
  "moderate-neutropenia": "risk-high",
  "severe-neutropenia": "risk-high"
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
  "cbc": {
    "wbc10e9L": null,
    "segmentedNeutrophilsPct": null,
    "bandsPct": null,
    "febrileOrUnwell": ""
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
