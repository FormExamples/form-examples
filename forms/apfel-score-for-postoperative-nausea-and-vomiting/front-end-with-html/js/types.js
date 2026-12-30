// Types, defaults, and display labels for Apfel Score for Postoperative Nausea and Vomiting (PONV).

export const BAND_LABELS = {
  "low-risk": "Low Risk (0\u20131; 10\u201321%)",
  "moderate-risk": "Moderate Risk (2; ~39%)",
  "high-risk": "High Risk (3\u20134; 61\u201379%)"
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
  "apfel": {
    "femaleSex": "",
    "nonSmoker": "",
    "historyPonvOrMotionSickness": "",
    "postopOpioidsExpected": ""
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
