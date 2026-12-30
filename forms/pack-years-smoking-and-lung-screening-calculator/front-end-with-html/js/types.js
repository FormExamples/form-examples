// Types, defaults, and display labels for Smoking Pack-Years & Lung Cancer Screening Eligibility Calculator.

export const BAND_LABELS = {
  "low-or-no-exposure": "Low / No Exposure (<10 PY)",
  "moderate-heavy-exposure": "Moderate\u2013Heavy Exposure",
  "ldct-screening-eligible": "LDCT Lung Screening Eligible"
};

export const BAND_SEVERITIES = {
  "low-or-no-exposure": "risk-low",
  "moderate-heavy-exposure": "risk-moderate",
  "ldct-screening-eligible": "risk-high"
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
  "smoking": {
    "ageYears": null,
    "cigarettesPerDay": null,
    "yearsSmoked": null,
    "yearsSinceQuit": null,
    "smokingStatus": ""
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
