// Types, defaults, and display labels for Basal Metabolic Rate (Mifflin-St Jeor) & TDEE Calculator.

export const BAND_LABELS = {
  "low-energy-requirement": "Low Energy Target (<1,800 kcal)",
  "standard-energy-requirement": "Standard Energy Target (1,800\u20132,799 kcal)",
  "high-energy-requirement": "High Energy Target (>=2,800 kcal)"
};

export const BAND_SEVERITIES = {
  "low-energy-requirement": "risk-moderate",
  "standard-energy-requirement": "risk-low",
  "high-energy-requirement": "risk-low"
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
  "nutrition": {
    "ageYears": null,
    "weightKg": null,
    "heightCm": null,
    "sex": "",
    "activityLevel": ""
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
