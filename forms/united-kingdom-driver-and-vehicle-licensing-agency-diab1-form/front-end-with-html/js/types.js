// Types, defaults, and display labels for UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive.

export const BAND_LABELS = {
  "meets-dvla-standards": "Meets DVLA Standards",
  "notify-dvla-medical-review": "Notify DVLA / Medical Review",
  "must-not-drive-notify-dvla": "MUST NOT DRIVE \u2014 Notify DVLA"
};

export const BAND_SEVERITIES = {
  "meets-dvla-standards": "risk-low",
  "notify-dvla-medical-review": "risk-moderate",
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
  "dvla": {
    "licenceGroup": "",
    "insulinOrSulphonylurea": "",
    "severeHypoPast12Months": "",
    "impairedHypoAwareness": "",
    "glucoseMonitoringCompliant": "",
    "visualOrNeuropathyComplication": ""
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
