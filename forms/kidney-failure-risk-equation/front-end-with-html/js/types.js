// Types, defaults, and display labels for Kidney Failure Risk Equation (KFRE 4-Variable).

export const BAND_LABELS = {
  "low-risk": "Low 5-Year Risk (<3%)",
  "moderate-risk": "Moderate 5-Year Risk (3\u20134.9%)",
  "high-risk": "High Risk (5-year >=5% or ACR >=70 — Refer)"
};

export const BAND_SEVERITIES = {
  "low-risk": "risk-low",
  "moderate-risk": "risk-moderate",
  "high-risk": "risk-high"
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
    "ageYears": null,
    "sex": "",
    "egfrMlMin": null,
    "uacrMgMmol": null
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
