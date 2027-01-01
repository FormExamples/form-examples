// Types, defaults, and display labels for HbA1c (IFCC ↔ DCCT) & Estimated Average Glucose (eAG) Calculator.

export const BAND_LABELS = {
  "normal-glycaemia": "Normal (<42 mmol/mol / <6.0%)",
  "non-diabetic-hyperglycaemia": "Prediabetes (42\u201347 mmol/mol)",
  "diabetes-range": "Diabetes Range (48\u201374 mmol/mol)",
  "markedly-elevated-diabetes": "Markedly Elevated (>=75 mmol/mol)"
};

export const BAND_SEVERITIES = {
  "normal-glycaemia": "risk-low",
  "non-diabetic-hyperglycaemia": "risk-moderate",
  "diabetes-range": "risk-high",
  "markedly-elevated-diabetes": "risk-high"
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
  "glycaemia": {
    "hba1cIfccMmolMol": null,
    "alteredRbcTurnover": ""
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
