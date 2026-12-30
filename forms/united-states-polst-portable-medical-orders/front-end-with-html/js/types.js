// Types, defaults, and display labels for United States POLST — Portable Medical Orders.

export const BAND_LABELS = {
  "valid-full-code": "Valid \u2014 Full Code / Full Treatment",
  "valid-dnr-order": "Valid \u2014 DNR Portable Order",
  "invalid-conflict-or-unsigned": "Invalid \u2014 Conflict or Unsigned"
};

export const BAND_SEVERITIES = {
  "valid-full-code": "risk-low",
  "valid-dnr-order": "risk-moderate",
  "invalid-conflict-or-unsigned": "risk-high"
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
  "orders": {
    "cprOrder": "",
    "medicalInterventions": "",
    "artificialNutrition": ""
  },
  "signatures": {
    "clinicianSigned": "",
    "patientOrSurrogateSigned": ""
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
