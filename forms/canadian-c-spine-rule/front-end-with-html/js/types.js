// Types, defaults, and display labels for Canadian C-Spine Rule.

export const BAND_LABELS = {
  "no-imaging-indicated": "No Imaging Indicated (Clear)",
  "imaging-indicated": "Cervical Spine Imaging Indicated"
};

export const BAND_SEVERITIES = {
  "no-imaging-indicated": "risk-low",
  "imaging-indicated": "risk-high"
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
    "age65OrOlder": "",
    "dangerousMechanism": "",
    "paraesthesiasInExtremities": ""
  },
  "lowRisk": {
    "simpleRearEndMvc": "",
    "sittingPositionInEd": "",
    "ambulatoryAtAnyTime": "",
    "delayedOnsetNeckPain": "",
    "absenceMidlineTenderness": ""
  },
  "rotation": {
    "canRotate45Degrees": ""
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
