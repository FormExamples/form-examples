// Types, defaults, and display labels for Mental Capacity Assessment (MCA 2005).

export const BAND_LABELS = {
  "has-capacity": "Has Capacity",
  "lacks-capacity": "Lacks Capacity (Best Interests)",
  "defer-support-needed": "Defer \u2014 Practicable Support Needed"
};

export const BAND_SEVERITIES = {
  "has-capacity": "risk-low",
  "lacks-capacity": "risk-high",
  "defer-support-needed": "risk-moderate"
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
  "decision": {
    "specificDecision": "",
    "practicableStepsTaken": ""
  },
  "functional": {
    "canUnderstand": "",
    "canRetain": "",
    "canUseOrWeigh": "",
    "canCommunicate": ""
  },
  "diagnostic": {
    "impairmentPresent": "",
    "causativeNexus": ""
  },
  "bestInterests": {
    "bestInterestsConsidered": "",
    "validLpaOrAdrt": "",
    "imcaRequired": ""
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
