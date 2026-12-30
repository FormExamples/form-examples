// Types, defaults, and display labels for Bishop Score for Cervical Ripening.

export const BAND_LABELS = {
  "unfavourable-ripening-needed": "Unfavourable (0\u20135 \u2014 Ripening)",
  "intermediate": "Intermediate (6\u20137)",
  "favourable-for-induction": "Favourable (>=8)"
};

export const BAND_SEVERITIES = {
  "unfavourable-ripening-needed": "risk-moderate",
  "intermediate": "risk-moderate",
  "favourable-for-induction": "risk-low"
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
  "bishop": {
    "dilation": "",
    "effacement": "",
    "station": "",
    "consistency": "",
    "position": ""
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
