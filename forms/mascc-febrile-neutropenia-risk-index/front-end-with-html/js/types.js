// Types, defaults, and display labels for MASCC Risk Index for Febrile Neutropenia.

export const BAND_LABELS = {
  "low-risk-outpatient-eligible": "Low Risk (>=21) \u2014 Outpatient Eligible",
  "high-risk-inpatient-iv-therapy": "High Risk (15\u201320) \u2014 Inpatient IV",
  "very-high-risk-critical-care": "Very High Risk (<15) \u2014 Urgent ICU Outreach"
};

export const BAND_SEVERITIES = {
  "low-risk-outpatient-eligible": "risk-low",
  "high-risk-inpatient-iv-therapy": "risk-high",
  "very-high-risk-critical-care": "risk-high"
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
  "mascc": {
    "burdenOfIllness": "",
    "noHypotension": "",
    "noCopd": "",
    "solidTumourOrNoFungal": "",
    "noDehydrationIv": "",
    "outpatientStatus": "",
    "ageUnder60": ""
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
