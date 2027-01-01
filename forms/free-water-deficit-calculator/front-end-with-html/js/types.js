// Types, defaults, and display labels for Free Water Deficit Calculator in Hypernatraemia.

export const BAND_LABELS = {
  "no-free-water-deficit": "No Free Water Deficit (Na <=145)",
  "mild-moderate-hypernatraemia": "Mild\u2013Moderate Hypernatraemia (146\u2013154)",
  "severe-hypernatraemia": "Severe Hypernatraemia (>=155)"
};

export const BAND_SEVERITIES = {
  "no-free-water-deficit": "risk-low",
  "mild-moderate-hypernatraemia": "risk-moderate",
  "severe-hypernatraemia": "risk-high"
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
  "fluid": {
    "weightKg": null,
    "serumSodiumMmolL": null,
    "tbwGroup": ""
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
