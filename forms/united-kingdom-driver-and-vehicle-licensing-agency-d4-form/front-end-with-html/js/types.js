// Types, defaults, and display labels for UK DVLA D4 Form — Group 2 (Lorry/Bus) Medical Examination.

export const BAND_LABELS = {
  "meets-group2-d4-standards": "Meets Group 2 Standards",
  "dvla-assessment-required": "DVLA Assessment Required",
  "refer-dvla-do-not-drive-group2": "Unfit / Refer to DVLA"
};

export const BAND_SEVERITIES = {
  "meets-group2-d4-standards": "risk-low",
  "dvla-assessment-required": "risk-moderate",
  "refer-dvla-do-not-drive-group2": "risk-high"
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
  "d4": {
    "visionStandardMet": "",
    "neurologicalClear": "",
    "cardiacBpClear": "",
    "sleepApnoeaControlled": "",
    "diabetesStatus": "",
    "psychiatricSubstanceClear": "",
    "musculoskeletalClear": ""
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
