// Types, defaults, and display labels for United States FMLA Medical Certification (Form WH-380-E).

export const BAND_LABELS = {
  "certified-serious-condition": "Certified \u2014 Qualifying Condition",
  "not-qualifying-condition": "Does Not Meet FMLA Threshold",
  "incomplete-unsigned": "Incomplete / Unsigned"
};

export const BAND_SEVERITIES = {
  "certified-serious-condition": "risk-low",
  "not-qualifying-condition": "risk-moderate",
  "incomplete-unsigned": "risk-high"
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
  "medical": {
    "inpatientCare": "",
    "incapacityPlusTreatment": "",
    "pregnancyOrPrenatal": "",
    "chronicCondition": "",
    "permanentOrMultipleTreatments": ""
  },
  "work": {
    "unableEssentialFunctions": "",
    "leaveScheduleType": "",
    "ginaGeneticInfoExcluded": "",
    "providerSigned": ""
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
