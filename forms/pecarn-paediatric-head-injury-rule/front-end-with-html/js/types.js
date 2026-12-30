// Types, defaults, and display labels for PECARN Paediatric Head Injury Rule.

export const BAND_LABELS = {
  "very-low-risk-no-ct": "Very Low Risk (No CT)",
  "intermediate-obs-or-ct": "Intermediate (Observe vs CT)",
  "high-risk-ct-recommended": "High Risk (CT Recommended)"
};

export const BAND_SEVERITIES = {
  "very-low-risk-no-ct": "risk-low",
  "intermediate-obs-or-ct": "risk-moderate",
  "high-risk-ct-recommended": "risk-high"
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
    "patientIdentifier": "",
    "ageGroup": ""
  },
  "highRisk": {
    "gcsUnder15OrAms": "",
    "palpableSkullFracture": "",
    "basilarSkullFractureSign": ""
  },
  "intermediate": {
    "nonFrontalHaematoma": "",
    "locFiveSecOrMore": "",
    "notActingNormallyPerParent": "",
    "anyLoc": "",
    "historyOfVomiting": "",
    "severeHeadache": "",
    "severeMechanism": ""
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
