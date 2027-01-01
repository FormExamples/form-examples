// Types, defaults, and display labels for LDL Cholesterol Calculator (Friedewald & NIH Sampson 2020).

export const BAND_LABELS = {
  "optimal-or-near-optimal-ldl": "Optimal / Near-Optimal (<3.0 mmol/L)",
  "elevated-ldl": "Elevated LDL-C (3.0\u20134.89 mmol/L)",
  "very-high-ldl-fh-screen": "Very High / FH Screen (>=4.9 mmol/L)"
};

export const BAND_SEVERITIES = {
  "optimal-or-near-optimal-ldl": "risk-low",
  "elevated-ldl": "risk-moderate",
  "very-high-ldl-fh-screen": "risk-high"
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
  "lipids": {
    "totalCholesterolMmolL": null,
    "hdlCholesterolMmolL": null,
    "triglyceridesMmolL": null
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
