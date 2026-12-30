// Types, defaults, and display labels for Canadian CT Head Rule.

export const BAND_LABELS = {
  "no-ct-indicated": "No CT Indicated",
  "medium-risk-ct-indicated": "Medium Risk \u2014 CT Indicated",
  "high-risk-ct-urgent": "High Risk \u2014 Urgent CT (<1h)"
};

export const BAND_SEVERITIES = {
  "no-ct-indicated": "risk-low",
  "medium-risk-ct-indicated": "risk-moderate",
  "high-risk-ct-urgent": "risk-high"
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
  "highRisk": {
    "gcsUnder15At2h": "",
    "openOrDepressedSkullFracture": "",
    "basalSkullFractureSign": "",
    "vomitingTwoOrMore": "",
    "age65OrOlder": ""
  },
  "mediumRisk": {
    "retrogradeAmnesia30Min": "",
    "dangerousMechanism": ""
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
