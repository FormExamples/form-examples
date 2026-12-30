// Types, defaults, and display labels for UKELD — UK Model for End-Stage Liver Disease Calculator.

export const BAND_LABELS = {
  "below-listing-threshold": "Below Listing (<49)",
  "meets-nhsbt-listing-threshold": "Meets Listing Threshold (49\u201359)",
  "high-mortality-urgent-transplant": "High Mortality / Urgent (>=60)"
};

export const BAND_SEVERITIES = {
  "below-listing-threshold": "risk-low",
  "meets-nhsbt-listing-threshold": "risk-moderate",
  "high-mortality-urgent-transplant": "risk-high"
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
  "labs": {
    "inr": null,
    "creatinineUmolL": null,
    "bilirubinUmolL": null,
    "sodiumMmolL": null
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
