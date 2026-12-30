// Types, defaults, and display labels for Asthma Annual Review.

export const BAND_LABELS = {
  "well-controlled": "Well Controlled",
  "partially-controlled": "Partially Controlled",
  "high-risk-uncontrolled": "High Risk / Uncontrolled"
};

export const BAND_SEVERITIES = {
  "well-controlled": "risk-low",
  "partially-controlled": "risk-moderate",
  "high-risk-uncontrolled": "risk-high"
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
  "control": {
    "rcpDifficultySleeping": "",
    "rcpDaytimeSymptoms": "",
    "rcpActivityInterference": ""
  },
  "risk": {
    "sabaOveruse": "",
    "oralSteroidCourses": "",
    "edOrHospitalAdmission": ""
  },
  "care": {
    "inhalerTechniqueSatisfactory": "",
    "actionPlanCurrent": ""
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
