// Types, defaults, and display labels for Lawton-Brody Instrumental Activities of Daily Living (IADL) Scale.

export const BAND_LABELS = {
  "high-function-independent": "High Function (7\u20138)",
  "moderate-impairment": "Moderate Impairment (4\u20136)",
  "low-function-dependent": "Low Function / Dependent (0\u20133)"
};

export const BAND_SEVERITIES = {
  "high-function-independent": "risk-low",
  "moderate-impairment": "risk-moderate",
  "low-function-dependent": "risk-high"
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
  "iadl": {
    "telephone": "",
    "shopping": "",
    "foodPreparation": "",
    "housekeeping": "",
    "laundry": "",
    "transportation": "",
    "medications": "",
    "finances": ""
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
