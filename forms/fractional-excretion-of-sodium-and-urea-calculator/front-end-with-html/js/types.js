// Types, defaults, and display labels for Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator.

export const BAND_LABELS = {
  "pre-renal-azotaemia": "Pre-Renal Azotaemia",
  "indeterminate-aki": "Indeterminate AKI",
  "intrinsic-renal-atn": "Intrinsic Renal Injury / ATN"
};

export const BAND_SEVERITIES = {
  "pre-renal-azotaemia": "risk-low",
  "indeterminate-aki": "risk-moderate",
  "intrinsic-renal-atn": "risk-high"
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
    "serumSodiumMmolL": null,
    "urineSodiumMmolL": null,
    "serumCreatinineUmolL": null,
    "urineCreatinineMmolL": null,
    "serumUreaMmolL": null,
    "urineUreaMmolL": null,
    "onDiuretics": ""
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
