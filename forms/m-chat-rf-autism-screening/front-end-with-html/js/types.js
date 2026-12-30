// Types, defaults, and display labels for M-CHAT-R/F Toddler Autism Screening.

export const BAND_LABELS = {
  "low-risk": "Low Risk (0\u20132)",
  "medium-risk": "Medium Risk (3\u20137 \u2014 Follow-Up)",
  "high-risk": "High Risk (8\u201320 \u2014 Refer)"
};

export const BAND_SEVERITIES = {
  "low-risk": "risk-low",
  "medium-risk": "risk-moderate",
  "high-risk": "risk-high"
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
  "partA": {
    "q1FollowsPoint": "",
    "q2SuspectedDeaf": "",
    "q3PretendPlay": "",
    "q4ClimbsThings": "",
    "q5UnusualFingerMovements": "",
    "q6PointsToAsk": "",
    "q7PointsToShow": "",
    "q8InterestInChildren": "",
    "q9ShowsObjects": "",
    "q10RespondsToName": ""
  },
  "partB": {
    "q11SmilesBack": "",
    "q12UpsetByNoise": "",
    "q13Walks": "",
    "q14EyeContact": "",
    "q15CopiesActions": "",
    "q16LooksWhereYouLook": "",
    "q17SeeksAttention": "",
    "q18UnderstandsInstructions": "",
    "q19ChecksFaceWhenNew": "",
    "q20LikesMovement": ""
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
