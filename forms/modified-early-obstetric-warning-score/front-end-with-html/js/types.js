// Types, defaults, and display labels for Modified Early Obstetric Warning Score (MEOWS).

export const BAND_LABELS = {
  "routine": "Routine (Green)",
  "repeat-observations": "Repeat Obs (1 Yellow)",
  "urgent-review": "Urgent Review (1 Red / 2+ Yellow)",
  "emergency": "Emergency (2+ Red)"
};

export const BAND_SEVERITIES = {
  "routine": "risk-low",
  "repeat-observations": "risk-moderate",
  "urgent-review": "risk-high",
  "emergency": "risk-high"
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
    "gestationPhase": ""
  },
  "obs": {
    "respiratoryRate": null,
    "oxygenSaturation": null,
    "temperatureC": null,
    "heartRate": null,
    "systolicBp": null,
    "diastolicBp": null
  },
  "neuro": {
    "neuroResponse": ""
  },
  "obstetric": {
    "proteinuria": "",
    "painScore": "",
    "lochiaAbnormal": "",
    "looksUnwell": ""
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
