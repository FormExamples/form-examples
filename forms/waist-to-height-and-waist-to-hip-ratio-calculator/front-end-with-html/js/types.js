// Types, defaults, and display labels for Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator.

export const BAND_LABELS = {
  "healthy-central-adiposity": "Healthy (<0.50)",
  "increased-central-adiposity": "Increased Risk (0.50\u20130.59)",
  "high-central-adiposity": "High Central Adiposity (>=0.60)"
};

export const BAND_SEVERITIES = {
  "healthy-central-adiposity": "risk-low",
  "increased-central-adiposity": "risk-moderate",
  "high-central-adiposity": "risk-high"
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
  "measures": {
    "waistCm": null,
    "hipCm": null,
    "heightCm": null,
    "sex": ""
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
