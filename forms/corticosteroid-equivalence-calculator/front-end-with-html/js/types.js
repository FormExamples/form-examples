// Types, defaults, and display labels for Systemic Corticosteroid Dose Equivalence & Adrenal Safety Calculator.

export const BAND_LABELS = {
  "physiologic-or-low-dose": "Physiologic / Low Dose",
  "short-course-moderate-steroid": "Short-Course Moderate Steroid",
  "supraphysiologic-adrenal-risk": "High-Dose / Adrenal Suppression Risk"
};

export const BAND_SEVERITIES = {
  "physiologic-or-low-dose": "risk-low",
  "short-course-moderate-steroid": "risk-moderate",
  "supraphysiologic-adrenal-risk": "risk-high"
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
  "steroid": {
    "corticosteroidAgent": "",
    "dailyDoseMg": null,
    "durationWeeks": null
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
