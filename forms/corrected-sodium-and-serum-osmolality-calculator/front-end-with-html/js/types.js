// Types, defaults, and display labels for Corrected Sodium & Serum Osmolality Calculator.

export const BAND_LABELS = {
  "normal-electrolytes-and-osmolality": "Normal Na+ & Osmolality",
  "abnormal-sodium-or-osmolality": "Abnormal Na+ / Osmolality",
  "critical-dysnatraemia-or-osmolar-gap": "Critical Dysnatraemia / Osmolar Gap"
};

export const BAND_SEVERITIES = {
  "normal-electrolytes-and-osmolality": "risk-low",
  "abnormal-sodium-or-osmolality": "risk-moderate",
  "critical-dysnatraemia-or-osmolar-gap": "risk-high"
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
    "measuredSodiumMmolL": null,
    "glucoseMmolL": null,
    "ureaMmolL": null,
    "measuredOsmolalityMosmKg": null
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
