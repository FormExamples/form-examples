// Types, defaults, and display labels for Geriatric Depression Scale — Short Form (GDS-15).

export const BAND_LABELS = {
  "normal-mood": "Normal (0\u20134)",
  "mild-depression-likely": "Mild Depression Suggested (5\u20138)",
  "moderate-depression-likely": "Moderate Depression (9\u201311)",
  "severe-depression-likely": "Severe Depression (12\u201315)"
};

export const BAND_SEVERITIES = {
  "normal-mood": "risk-low",
  "mild-depression-likely": "risk-moderate",
  "moderate-depression-likely": "risk-high",
  "severe-depression-likely": "risk-high"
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
  "gds": {
    "q1Satisfied": "",
    "q2DroppedActivities": "",
    "q3LifeEmpty": "",
    "q4OftenBored": "",
    "q5GoodSpirits": "",
    "q6AfraidBad": "",
    "q7FeelHappy": "",
    "q8FeelHelpless": "",
    "q9StayHome": "",
    "q10MemoryProblems": "",
    "q11WonderfulAlive": "",
    "q12FeelWorthless": "",
    "q13FullOfEnergy": "",
    "q14Hopeless": "",
    "q15OthersBetterOff": ""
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
