// Types, defaults, and display labels for UK DVLA FEP1 Form — Epilepsy & Seizure Fitness to Drive.

export const BAND_LABELS = {
  "meets-group-1-standards": "Meets Group 1 Standards",
  "dvla-review-or-temporary-cessation": "Temporary Cessation / DVLA Review",
  "must-not-drive-notify-dvla": "MUST NOT DRIVE \u2014 Notify DVLA"
};

export const BAND_SEVERITIES = {
  "meets-group-1-standards": "risk-low",
  "dvla-review-or-temporary-cessation": "risk-moderate",
  "must-not-drive-notify-dvla": "risk-high"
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
  "fep": {
    "licenceGroup": "",
    "seizureHistory": "",
    "medicationWithdrawalActive": "",
    "structuralBrainLesion": ""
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
