// Types, defaults, and display labels for Clinical Opiate Withdrawal Scale (COWS).

export const BAND_LABELS = {
  "no-active-withdrawal": "No Withdrawal (0\u20134)",
  "mild-withdrawal": "Mild (5\u201312)",
  "moderate-withdrawal": "Moderate (13\u201324)",
  "moderately-severe": "Moderately Severe (25\u201336)",
  "severe-withdrawal": "Severe (>36)"
};

export const BAND_SEVERITIES = {
  "no-active-withdrawal": "risk-low",
  "mild-withdrawal": "risk-low",
  "moderate-withdrawal": "risk-moderate",
  "moderately-severe": "risk-high",
  "severe-withdrawal": "risk-high"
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
  "cows": {
    "restingPulse": "",
    "sweating": "",
    "restlessness": "",
    "pupilSize": "",
    "boneJointAches": "",
    "runnyNoseTearing": "",
    "giUpset": "",
    "tremor": "",
    "yawning": "",
    "anxietyIrritability": "",
    "goosefleshSkin": ""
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
