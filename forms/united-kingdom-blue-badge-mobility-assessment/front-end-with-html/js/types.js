// Types, defaults, and display labels for UK Blue Badge Mobility & Hidden-Disability Assessment.

export const BAND_LABELS = {
  "eligible-for-blue-badge": "Eligible for Blue Badge",
  "expert-mobility-assessment-needed": "Independent Mobility Assessment Needed",
  "does-not-meet-criteria": "Does Not Meet Criteria"
};

export const BAND_SEVERITIES = {
  "eligible-for-blue-badge": "risk-low",
  "expert-mobility-assessment-needed": "risk-moderate",
  "does-not-meet-criteria": "risk-high"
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
  "bb": {
    "automaticEligibility": "",
    "walkingDifficulty": "",
    "nonVisibleDisability": "",
    "enduringThreeYears": ""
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
