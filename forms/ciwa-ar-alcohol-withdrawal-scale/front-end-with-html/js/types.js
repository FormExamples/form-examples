// Types, defaults, and display labels for CIWA-Ar Alcohol Withdrawal Scale.

export const BAND_LABELS = {
  "absent-or-mild": "Absent / Mild (0\u20139)",
  "moderate-withdrawal": "Moderate (10\u201319)",
  "severe-withdrawal": "Severe (>=20)"
};

export const BAND_SEVERITIES = {
  "absent-or-mild": "risk-low",
  "moderate-withdrawal": "risk-moderate",
  "severe-withdrawal": "risk-high"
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
  "ciwa": {
    "nauseaVomiting": "",
    "tremor": "",
    "paroxysmalSweats": "",
    "anxiety": "",
    "agitation": "",
    "tactileDisturbances": "",
    "auditoryDisturbances": "",
    "visualDisturbances": "",
    "headache": "",
    "orientation": ""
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
