// Types, defaults, and display labels for Mid-Parental Target Height Calculator (Tanner Formula).

export const BAND_LABELS = {
  "standard-genetic-target-range": "Standard Genetic Target Range",
  "extreme-familial-target-range": "Extreme Familial Stature Range"
};

export const BAND_SEVERITIES = {
  "standard-genetic-target-range": "risk-low",
  "extreme-familial-target-range": "risk-moderate"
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
  "growth": {
    "motherHeightCm": null,
    "fatherHeightCm": null,
    "childSex": ""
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
