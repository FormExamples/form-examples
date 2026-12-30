// Types, defaults, and display labels for PRISMA-7 Frailty Screening Tool.

export const BAND_LABELS = {
  "negative-frailty-screen": "Negative (0\u20132)",
  "positive-frailty-screen": "Positive Frailty Screen (3\u20134)",
  "high-frailty-cga-urgent": "High Frailty (5\u20137)"
};

export const BAND_SEVERITIES = {
  "negative-frailty-screen": "risk-low",
  "positive-frailty-screen": "risk-moderate",
  "high-frailty-cga-urgent": "risk-high"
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
  "p7": {
    "ageOver85": "",
    "maleSex": "",
    "healthLimitsActivities": "",
    "needRegularHelp": "",
    "healthRequiresStayingHome": "",
    "canCountOnSomeone": "",
    "usesMobilityAid": ""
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
