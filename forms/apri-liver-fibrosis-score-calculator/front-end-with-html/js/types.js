// Types, defaults, and display labels for APRI — AST-to-Platelet Ratio Index Calculator.

export const BAND_LABELS = {
  "low-probability-fibrosis": "Low Fibrosis Risk (APRI 0.50 or below)",
  "indeterminate-fibrosis": "Indeterminate (not used since WHO 2024)",
  "significant-fibrosis-likely": "Significant Fibrosis (above 0.50, up to 1.00)",
  "high-probability-cirrhosis": "High Probability Cirrhosis (above 1.00)"
};

export const BAND_SEVERITIES = {
  "low-probability-fibrosis": "risk-low",
  "indeterminate-fibrosis": "risk-moderate",
  "significant-fibrosis-likely": "risk-high",
  "high-probability-cirrhosis": "risk-high"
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
  "labs": {
    "astUL": null,
    "astUpperLimitNormalUL": null,
    "platelets10e9L": null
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
