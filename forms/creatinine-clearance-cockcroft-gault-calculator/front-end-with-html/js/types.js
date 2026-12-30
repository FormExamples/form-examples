// Types, defaults, and display labels for Creatinine Clearance Calculator (Cockcroft-Gault).

export const BAND_LABELS = {
  "normal-or-mild": "Normal / Mild (>=60 mL/min)",
  "moderate-impairment": "Moderate (30\u201359 mL/min)",
  "severe-impairment": "Severe (15\u201329 mL/min)",
  "kidney-failure": "Kidney Failure (<15 mL/min)"
};

export const BAND_SEVERITIES = {
  "normal-or-mild": "risk-low",
  "moderate-impairment": "risk-moderate",
  "severe-impairment": "risk-high",
  "kidney-failure": "risk-high"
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
  "params": {
    "ageYears": null,
    "dosingWeightKg": null,
    "serumCreatinineUmolL": null,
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
