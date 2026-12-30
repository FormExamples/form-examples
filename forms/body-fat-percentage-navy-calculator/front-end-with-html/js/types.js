// Types, defaults, and display labels for US Navy Circumference Body Fat Percentage Calculator.

export const BAND_LABELS = {
  "below-essential-fat-floor": "Below Essential Fat Floor",
  "healthy-fitness-range": "Healthy / Fitness Range",
  "elevated-body-fat-obesity-range": "Elevated Body Fat (ACE Obesity Range)"
};

export const BAND_SEVERITIES = {
  "below-essential-fat-floor": "risk-high",
  "healthy-fitness-range": "risk-low",
  "elevated-body-fat-obesity-range": "risk-moderate"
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
  "body": {
    "sex": "",
    "heightCm": null,
    "neckCm": null,
    "waistCm": null,
    "hipCm": null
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
