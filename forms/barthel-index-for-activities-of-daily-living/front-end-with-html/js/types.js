// Types, defaults, and display labels for Barthel Index for Activities of Daily Living.

export const BAND_LABELS = {
  "slight-or-independent": "Independent / Slight (91\u2013100)",
  "moderate-dependency": "Moderate Dependency (61\u201390)",
  "severe-dependency": "Severe Dependency (21\u201360)",
  "total-dependency": "Total Dependency (0\u201320)"
};

export const BAND_SEVERITIES = {
  "slight-or-independent": "risk-low",
  "moderate-dependency": "risk-moderate",
  "severe-dependency": "risk-high",
  "total-dependency": "risk-high"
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
  "adl": {
    "feeding": "",
    "bathing": "",
    "grooming": "",
    "dressing": "",
    "bowels": "",
    "bladder": "",
    "toiletUse": "",
    "transfers": "",
    "mobility": "",
    "stairs": ""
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
