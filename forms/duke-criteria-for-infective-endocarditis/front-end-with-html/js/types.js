// Types, defaults, and display labels for 2023 Duke-ISCVID Criteria for Infective Endocarditis.

export const BAND_LABELS = {
  "not-meeting-criteria": "Does Not Meet Criteria",
  "possible-endocarditis": "Possible Endocarditis",
  "definite-endocarditis": "Definite Endocarditis"
};

export const BAND_SEVERITIES = {
  "not-meeting-criteria": "risk-low",
  "possible-endocarditis": "risk-moderate",
  "definite-endocarditis": "risk-high"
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
  "criteria": {
    "pathologicCriteria": "",
    "majorMicrobiology": "",
    "majorImagingOrSurgical": "",
    "minorPredisposition": "",
    "minorFever": "",
    "minorVascular": "",
    "minorImmunologic": "",
    "minorMicrobiology": "",
    "minorImaging": "",
    "minorPhysicalExam": ""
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
