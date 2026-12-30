// Types, defaults, and display labels for SBAR Clinical Handover & Escalation.

export const BAND_LABELS = {
  "routine-complete": "Routine Handover Complete",
  "urgent-handover": "Urgent Review (<30 min)",
  "immediate-escalation": "Immediate Escalation"
};

export const BAND_SEVERITIES = {
  "routine-complete": "risk-low",
  "urgent-handover": "risk-moderate",
  "immediate-escalation": "risk-high"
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
  "sbar": {
    "situation": "",
    "background": "",
    "assessment": "",
    "recommendation": ""
  },
  "escalation": {
    "urgencyLevel": "",
    "readBackConfirmed": "",
    "criticalResultsPending": ""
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
