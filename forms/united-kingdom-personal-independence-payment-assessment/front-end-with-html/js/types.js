// Types, defaults, and display labels for United Kingdom Personal Independence Payment (PIP2) Assessment.

export const BAND_LABELS = {
  "below-award-threshold": "Below Threshold (<8 pts both)",
  "standard-award-indicated": "Standard Rate Indicated (8\u201311)",
  "enhanced-award-indicated": "Enhanced Rate Indicated (>=12)"
};

export const BAND_SEVERITIES = {
  "below-award-threshold": "risk-low",
  "standard-award-indicated": "risk-moderate",
  "enhanced-award-indicated": "risk-high"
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
  "dailyLiving": {
    "preparingFood": "",
    "takingNutrition": "",
    "managingTherapy": "",
    "washingBathing": "",
    "managingToilet": "",
    "dressingUndressing": "",
    "communicatingVerbally": "",
    "readingUnderstanding": "",
    "engagingFaceToFace": "",
    "budgetingDecisions": ""
  },
  "mobility": {
    "planningFollowingJourneys": "",
    "movingAround": ""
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
