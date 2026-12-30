// Types, defaults, and display labels for Ganzoni Formula IV Iron Deficit Calculator.

export const BAND_LABELS = {
  "stores-repletion-only": "Stores Repletion Only (<=500 mg)",
  "single-infusion-iv-iron": "Single IV Infusion (501\u20131,000 mg)",
  "multi-dose-iv-iron": "Split Multi-Dose IV Iron (>1,000 mg)"
};

export const BAND_SEVERITIES = {
  "stores-repletion-only": "risk-low",
  "single-infusion-iv-iron": "risk-moderate",
  "multi-dose-iv-iron": "risk-high"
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
  "iron": {
    "weightKg": null,
    "targetHbGDl": null,
    "actualHbGDl": null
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
