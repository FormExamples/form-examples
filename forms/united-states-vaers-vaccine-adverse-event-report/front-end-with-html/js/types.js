// Types, defaults, and display labels for US CDC/FDA VAERS Vaccine Adverse Event Report.

export const BAND_LABELS = {
  "non-serious-local-reaction": "Non-Serious Reaction",
  "standard-vaers-report": "Standard VAERS Report",
  "mandatory-urgent-vaers-report": "Urgent Serious-AEFI VAERS Report"
};

export const BAND_SEVERITIES = {
  "non-serious-local-reaction": "risk-low",
  "standard-vaers-report": "risk-moderate",
  "mandatory-urgent-vaers-report": "risk-high"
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
  "vaers": {
    "lifeThreateningOrDeath": "",
    "hospitalizationOrDisability": "",
    "erOrDoctorVisit": "",
    "reportableTableEvent": "",
    "vaccineLotRecorded": ""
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
