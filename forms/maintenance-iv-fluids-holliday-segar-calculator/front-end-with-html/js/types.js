// Types, defaults, and display labels for Maintenance IV Fluids Calculator (Holliday-Segar 4-2-1 Rule).

export const BAND_LABELS = {
  "standard-maintenance-rate": "Standard 4-2-1 Maintenance",
  "restricted-maintenance-rate": "Restricted (2/3) Maintenance"
};

export const BAND_SEVERITIES = {
  "standard-maintenance-rate": "risk-low",
  "restricted-maintenance-rate": "risk-moderate"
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
    "fluidRestriction": ""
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
