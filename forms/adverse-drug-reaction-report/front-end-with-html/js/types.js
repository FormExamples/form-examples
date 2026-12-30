// Types, defaults, and display labels for Adverse Drug Reaction (ADR) Report & Naranjo Scale.

export const BAND_LABELS = {
  "doubtful-adr": "Doubtful (<=0)",
  "possible-adr": "Possible (1\u20134)",
  "probable-adr": "Probable (5\u20138)",
  "definite-adr": "Definite (>=9)"
};

export const BAND_SEVERITIES = {
  "doubtful-adr": "risk-low",
  "possible-adr": "risk-moderate",
  "probable-adr": "risk-high",
  "definite-adr": "risk-high"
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
    "patientIdentifier": "",
    "suspectedDrug": "",
    "seriousness": ""
  },
  "naranjo": {
    "priorConclusiveReports": "",
    "appearedAfterDrug": "",
    "improvedOnDiscontinuation": "",
    "reappearedOnRechallenge": "",
    "alternativeCausesPresent": "",
    "reappearedWithPlacebo": "",
    "toxicDrugConcentration": "",
    "doseResponseRelationship": "",
    "similarPriorReaction": "",
    "confirmedByObjectiveEvidence": ""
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
