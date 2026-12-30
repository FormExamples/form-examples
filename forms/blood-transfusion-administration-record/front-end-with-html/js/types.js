// Types, defaults, and display labels for Blood Transfusion Administration Record.

export const BAND_LABELS = {
  "safe-completed": "Safe / Completed",
  "pause-clinical-review": "Pause \u2014 Clinical Review",
  "do-not-transfuse": "DO NOT TRANSFUSE (Check Failed)",
  "stop-emergency-reaction": "STOP \u2014 Emergency Reaction"
};

export const BAND_SEVERITIES = {
  "safe-completed": "risk-low",
  "pause-clinical-review": "risk-moderate",
  "do-not-transfuse": "risk-high",
  "stop-emergency-reaction": "risk-high"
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
    "componentType": "",
    "unitDonationNumber": ""
  },
  "checks": {
    "twoPersonIdVerified": "",
    "bloodGroupCompatibilityChecked": "",
    "expiryAndVisualIntegrityOk": "",
    "specialRequirementsChecked": "",
    "informedConsentDocumented": ""
  },
  "monitoring": {
    "baselineObsRecorded": "",
    "fifteenMinObsRecorded": "",
    "withinFourHourWindow": "",
    "reactionSeverity": ""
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
