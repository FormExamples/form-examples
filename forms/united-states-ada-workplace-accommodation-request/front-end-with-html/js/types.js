// Types, defaults, and display labels for United States ADA Workplace Accommodation Request.

export const BAND_LABELS = {
  "ready-to-implement": "Ready to Implement",
  "interactive-process-pending": "Interactive Process Pending",
  "legal-alternative-review": "Legal / Alternative Review (Undue Hardship)"
};

export const BAND_SEVERITIES = {
  "ready-to-implement": "risk-low",
  "interactive-process-pending": "risk-moderate",
  "legal-alternative-review": "risk-high"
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
  "request": {
    "functionalLimitation": "",
    "requestedAccommodation": "",
    "affectsEssentialFunctions": ""
  },
  "review": {
    "interactiveDialogueHeld": "",
    "undueHardshipClaimed": "",
    "confidentialFileSeparated": ""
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
