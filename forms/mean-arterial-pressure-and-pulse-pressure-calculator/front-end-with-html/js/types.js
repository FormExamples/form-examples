// Types, defaults, and display labels for Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator.

export const BAND_LABELS = {
  "normal-perfusion": "Normal Perfusion",
  "hypertensive-elevation": "Hypertensive Elevation (MAP >110)",
  "haemodynamic-instability-shock": "Instability / Shock Alert"
};

export const BAND_SEVERITIES = {
  "normal-perfusion": "risk-low",
  "hypertensive-elevation": "risk-moderate",
  "haemodynamic-instability-shock": "risk-high"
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
  "vitals": {
    "systolicBpMmHg": null,
    "diastolicBpMmHg": null,
    "heartRateBpm": null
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
