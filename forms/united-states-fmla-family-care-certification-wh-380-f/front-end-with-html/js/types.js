// Types, defaults, and display labels for US FMLA Medical Certification — Family Member (Form WH-380-F).

export const BAND_LABELS = {
  "certified-family-fmla-leave": "Certified WH-380-F Leave",
  "clarification-or-partial-criteria": "Clarification Needed",
  "does-not-meet-fmla-criteria": "Does Not Meet FMLA Criteria"
};

export const BAND_SEVERITIES = {
  "certified-family-fmla-leave": "risk-low",
  "clarification-or-partial-criteria": "risk-moderate",
  "does-not-meet-fmla-criteria": "risk-high"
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
  "fmla": {
    "qualifyingFamilyRelationship": "",
    "seriousHealthCondition": "",
    "careNeededFromEmployee": "",
    "leaveSchedule": ""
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
