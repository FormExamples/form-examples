// Types, defaults, and display labels for WHO-5 Well-Being Index.

export const BAND_LABELS = {
  "good-wellbeing": "Good Wellbeing (>50%)",
  "reduced-wellbeing-screen": "Reduced Wellbeing (29\u201350%)",
  "likely-depression-screen": "Low Wellbeing / Likely Depression (<=28%)"
};

export const BAND_SEVERITIES = {
  "good-wellbeing": "risk-low",
  "reduced-wellbeing-screen": "risk-moderate",
  "likely-depression-screen": "risk-high"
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
  "who5": {
    "cheerfulGoodSpirits": "",
    "calmRelaxed": "",
    "activeVigorous": "",
    "wokeFreshRested": "",
    "dailyLifeInteresting": ""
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
