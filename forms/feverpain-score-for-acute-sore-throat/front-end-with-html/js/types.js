// Types, defaults, and display labels for FeverPAIN Score for Acute Sore Throat.

export const BAND_LABELS = {
  "low-likelihood-no-antibiotic": "Low (0\u20131) \u2014 No Antibiotic",
  "intermediate-backup-antibiotic": "Intermediate (2\u20133) \u2014 Back-up Rx",
  "high-likelihood-immediate-or-backup-abx": "High (4\u20135) \u2014 Immediate / Back-up Rx"
};

export const BAND_SEVERITIES = {
  "low-likelihood-no-antibiotic": "risk-low",
  "intermediate-backup-antibiotic": "risk-moderate",
  "high-likelihood-immediate-or-backup-abx": "risk-high"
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
  "fp": {
    "feverPast24h": "",
    "purulence": "",
    "attendRapidly": "",
    "inflamedTonsils": "",
    "noCoughOrCoryza": ""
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
