// Types, defaults, and display labels for UK Deprivation of Liberty Safeguards (DoLS Form 1) Request.

export const BAND_LABELS = {
  "dols-not-triggered-review-restrictions": "DoLS Not Triggered",
  "standard-dols-request-required": "Submit Standard DoLS Form 1",
  "urgent-and-standard-dols-required": "Grant 7-Day Urgent + Standard DoLS"
};

export const BAND_SEVERITIES = {
  "dols-not-triggered-review-restrictions": "risk-low",
  "standard-dols-request-required": "risk-moderate",
  "urgent-and-standard-dols-required": "risk-high"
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
  "dols": {
    "lacksCapacityForCare": "",
    "continuousSupervision": "",
    "notFreeToLeave": "",
    "alreadyDeprivedUrgent": ""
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
