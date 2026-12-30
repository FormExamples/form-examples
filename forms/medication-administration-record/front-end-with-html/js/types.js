// Types, defaults, and display labels for Inpatient Medication Administration Record (MAR) Safety Check.

export const BAND_LABELS = {
  "safe-administration-complete": "Safe Administration Complete (4/4)",
  "safety-check-gap-hold": "Safety Gap \u2014 Hold (2\u20133)",
  "critical-medication-safety-stop": "Critical Safety Stop (0\u20131)"
};

export const BAND_SEVERITIES = {
  "safe-administration-complete": "risk-low",
  "safety-check-gap-hold": "risk-moderate",
  "critical-medication-safety-stop": "risk-high"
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
  "mar": {
    "fiveRightsVerified": "",
    "allergyChecked": "",
    "highAlertDoubleChecked": "",
    "administrationStatus": ""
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
