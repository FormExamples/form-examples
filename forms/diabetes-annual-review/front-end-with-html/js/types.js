// Types, defaults, and display labels for Diabetes Annual Review.

export const BAND_LABELS = {
  "on-target": "On Target",
  "needs-intensification": "Needs Intensification",
  "high-risk-urgent-review": "High Risk \u2014 Urgent Review"
};

export const BAND_SEVERITIES = {
  "on-target": "risk-low",
  "needs-intensification": "risk-moderate",
  "high-risk-urgent-review": "risk-high"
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
  "glycaemia": {
    "hba1cBand": "",
    "severeHypoglycaemia": ""
  },
  "cardiorenal": {
    "bpControlled": "",
    "albuminuriaPresent": ""
  },
  "screening": {
    "footRiskStatus": "",
    "retinalScreeningCurrent": "",
    "lipidsAndStatinReviewed": ""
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
