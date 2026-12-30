// Types, defaults, and display labels for Clinical Dehydration Scale (CDS) for Children.

export const BAND_LABELS = {
  "no-dehydration": "No Dehydration (0)",
  "some-dehydration": "Some Dehydration (1\u20134)",
  "moderate-to-severe-dehydration": "Moderate-to-Severe (5\u20138)"
};

export const BAND_SEVERITIES = {
  "no-dehydration": "risk-low",
  "some-dehydration": "risk-moderate",
  "moderate-to-severe-dehydration": "risk-high"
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
  "cds": {
    "generalAppearance": "",
    "eyes": "",
    "mucousMembranes": "",
    "tears": ""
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
