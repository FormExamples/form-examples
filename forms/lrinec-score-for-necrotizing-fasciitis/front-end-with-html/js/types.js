// Types, defaults, and display labels for LRINEC Score for Necrotizing Fasciitis.

export const BAND_LABELS = {
  "low-lrinec-does-not-exclude": "Low LRINEC (<=5 \u2014 Does Not Exclude)",
  "intermediate-risk-surgical-review": "Intermediate (6\u20137) \u2014 Surgical Review",
  "high-risk-urgent-debridement": "High (>=8) \u2014 Emergency Surgery"
};

export const BAND_SEVERITIES = {
  "low-lrinec-does-not-exclude": "risk-low",
  "intermediate-risk-surgical-review": "risk-moderate",
  "high-risk-urgent-debridement": "risk-high"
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
  "lab": {
    "crpLevel": "",
    "wbcLevel": "",
    "hbLevel": "",
    "sodiumLevel": "",
    "creatinineLevel": "",
    "glucoseLevel": "",
    "painOutOfProportion": ""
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
