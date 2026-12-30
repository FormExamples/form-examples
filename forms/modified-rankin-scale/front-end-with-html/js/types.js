// Types, defaults, and display labels for Modified Rankin Scale (mRS) for Neurologic Disability.

export const BAND_LABELS = {
  "functional-independence": "Functional Independence (0\u20132)",
  "moderate-disability": "Moderate Disability (3)",
  "severe-dependency": "Severe Dependency (4\u20135)",
  "deceased": "Deceased (6)"
};

export const BAND_SEVERITIES = {
  "functional-independence": "risk-low",
  "moderate-disability": "risk-moderate",
  "severe-dependency": "risk-high",
  "deceased": "risk-high"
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
  "mrs": {
    "mrsGrade": "",
    "assessmentTimepoint": ""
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
