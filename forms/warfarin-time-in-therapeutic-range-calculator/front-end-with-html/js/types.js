// Types, defaults, and display labels for Warfarin Time in Therapeutic Range (TTR %) & INR Safety Calculator.

export const BAND_LABELS = {
  "adequate-anticoagulation-control": "Adequate Control (TTR >=65%)",
  "poor-anticoagulation-control": "Poor Control (TTR <65%)",
  "critical-supratherapeutic-inr": "Critical Supratherapeutic INR (>=5.0)"
};

export const BAND_SEVERITIES = {
  "adequate-anticoagulation-control": "risk-low",
  "poor-anticoagulation-control": "risk-moderate",
  "critical-supratherapeutic-inr": "risk-high"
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
  "warfarin": {
    "totalInrTests": null,
    "testsInRange": null,
    "latestInr": null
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
