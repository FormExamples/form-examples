// Types, defaults, and display labels for Target Heart Rate & Karvonen Training Zone Calculator.

export const BAND_LABELS = {
  "light-recovery-rehab-zone": "Light / Rehab (<40% HRR)",
  "moderate-aerobic-zone": "Moderate Aerobic (40\u201359% HRR)",
  "vigorous-anaerobic-zone": "Vigorous / Threshold (>=60% HRR)"
};

export const BAND_SEVERITIES = {
  "light-recovery-rehab-zone": "risk-low",
  "moderate-aerobic-zone": "risk-low",
  "vigorous-anaerobic-zone": "risk-moderate"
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
  "cardio": {
    "ageYears": null,
    "restingHeartRateBpm": null,
    "targetIntensityPct": null,
    "onBetaBlocker": ""
  },
  "note": {
    "clinicalNotes": ""
  }
};
}

export function bandLabel(band, complete = true) {
  if (!band) return complete ? 'Not classified' : 'Incomplete';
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
