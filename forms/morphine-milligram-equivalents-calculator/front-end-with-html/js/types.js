// Types, defaults, and display labels for Morphine Milligram Equivalents (MME/day) Calculator.

export const BAND_LABELS = {
  "lower-opioid-burden": "Lower Burden (<50 MME/day)",
  "elevated-risk-50-to-89": "Elevated Risk (50\u201389 MME/day)",
  "high-overdose-risk-90-plus": "High Overdose Risk (>=90 MME/day)"
};

export const BAND_SEVERITIES = {
  "lower-opioid-burden": "risk-low",
  "elevated-risk-50-to-89": "risk-moderate",
  "high-overdose-risk-90-plus": "risk-high"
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
  "opioid": {
    "opioidAgent": "",
    "dailyDoseAmount": null,
    "concurrentBenzodiazepine": ""
  },
  "note": {
    "clinicalNotes": ""
  }
};
}

export function bandLabel(band, complete = true) {
  if (!band) return complete ? 'Not banded' : 'Incomplete';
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
