// Types, defaults, and display labels for Surgical Site Infection (SSI) Surveillance Form.

export const BAND_LABELS = {
  "no-ssi-identified": "No SSI Identified",
  "superficial-incisional-ssi": "Superficial Incisional SSI",
  "deep-or-organ-space-ssi": "Deep / Organ-Space SSI"
};

export const BAND_SEVERITIES = {
  "no-ssi-identified": "risk-low",
  "superficial-incisional-ssi": "risk-moderate",
  "deep-or-organ-space-ssi": "risk-high"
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
  "ssi": {
    "purulentDrainage": "",
    "positiveMicrobiology": "",
    "deepOrOrganInvolvement": "",
    "prostheticImplantPresent": ""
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
