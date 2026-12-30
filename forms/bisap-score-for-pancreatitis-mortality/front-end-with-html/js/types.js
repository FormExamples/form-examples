// Types, defaults, and display labels for BISAP Score for Acute Pancreatitis Mortality.

export const BAND_LABELS = {
  "low-mortality-risk": "Low Risk (0\u20131)",
  "moderate-risk": "Moderate Risk (2)",
  "high-mortality-risk": "High Risk (3\u20135)"
};

export const BAND_SEVERITIES = {
  "low-mortality-risk": "risk-low",
  "moderate-risk": "risk-moderate",
  "high-mortality-risk": "risk-high"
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
  "bisap": {
    "bunElevated": "",
    "impairedMentalStatus": "",
    "sirsCriteriaMet": "",
    "ageOver60": "",
    "pleuralEffusion": ""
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
