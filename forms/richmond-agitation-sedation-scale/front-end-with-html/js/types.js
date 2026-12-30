// Types, defaults, and display labels for Richmond Agitation-Sedation Scale (RASS).

export const BAND_LABELS = {
  "target-alert-or-light-sedation": "Target Alert / Light Sedation (-2 to 0)",
  "restless": "Restless (+1)",
  "moderate-to-deep-sedation": "Moderate to Deep Sedation (-3 to -4)",
  "agitated-or-combative": "Agitated / Combative (+2 to +4)",
  "unarousable": "Unarousable (-5)"
};

export const BAND_SEVERITIES = {
  "target-alert-or-light-sedation": "risk-low",
  "restless": "risk-moderate",
  "moderate-to-deep-sedation": "risk-moderate",
  "agitated-or-combative": "risk-high",
  "unarousable": "risk-high"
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
  "sedation": {
    "rassLevel": "",
    "targetStatus": ""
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
