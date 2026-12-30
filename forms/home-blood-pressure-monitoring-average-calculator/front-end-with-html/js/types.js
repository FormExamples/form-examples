// Types, defaults, and display labels for Home Blood Pressure Monitoring (HBPM) Average Calculator (NICE NG136).

export const BAND_LABELS = {
  "normotensive-hbpm": "Normotensive (<135/85)",
  "stage-1-hypertension": "Stage 1 Hypertension (135/85\u2013149/94)",
  "stage-2-hypertension": "Stage 2 Hypertension (>=150/95)",
  "severe-hypertension-same-day-review": "Severe Hypertension (>=180/120)"
};

export const BAND_SEVERITIES = {
  "normotensive-hbpm": "risk-low",
  "stage-1-hypertension": "risk-moderate",
  "stage-2-hypertension": "risk-high",
  "severe-hypertension-same-day-review": "risk-high"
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
  "bp": {
    "day2Sbp": null,
    "day2Dbp": null,
    "day3Sbp": null,
    "day3Dbp": null,
    "day4Sbp": null,
    "day4Dbp": null,
    "day5Sbp": null,
    "day5Dbp": null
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
