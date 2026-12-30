// Types, defaults, and display labels for Revised Cardiac Risk Index (Lee RCRI).

export const BAND_LABELS = {
  "class-i-low-risk": "Class I \u2014 Low (0)",
  "class-ii-moderate-risk": "Class II \u2014 Moderate (1)",
  "class-iii-elevated-risk": "Class III \u2014 Elevated (2)",
  "class-iv-high-risk": "Class IV \u2014 High (>=3)"
};

export const BAND_SEVERITIES = {
  "class-i-low-risk": "risk-low",
  "class-ii-moderate-risk": "risk-moderate",
  "class-iii-elevated-risk": "risk-high",
  "class-iv-high-risk": "risk-high"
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
  "rcri": {
    "highRiskSurgery": "",
    "ischaemicHeartDisease": "",
    "heartFailure": "",
    "cerebrovascularDisease": "",
    "insulinTherapy": "",
    "creatinineOver2": ""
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
