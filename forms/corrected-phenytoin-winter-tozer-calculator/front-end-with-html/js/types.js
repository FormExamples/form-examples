// Types, defaults, and display labels for Corrected Phenytoin Calculator (Winter-Tozer / Sheiner-Tozer).

export const BAND_LABELS = {
  "subtherapeutic-phenytoin": "Subtherapeutic (<10 mg/L)",
  "therapeutic-phenytoin": "Therapeutic (10\u201320 mg/L)",
  "toxic-phenytoin": "Toxic (>20 mg/L)"
};

export const BAND_SEVERITIES = {
  "subtherapeutic-phenytoin": "risk-moderate",
  "therapeutic-phenytoin": "risk-low",
  "toxic-phenytoin": "risk-high"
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
  "tdm": {
    "measuredPhenytoinMgL": null,
    "serumAlbuminGL": null,
    "crclUnder10": ""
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
