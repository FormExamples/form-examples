// Types, defaults, and display labels for DAS28-ESR Rheumatoid Arthritis Disease Activity Score.

export const BAND_LABELS = {
  "remission": "Remission (<2.6)",
  "low-disease-activity": "Low Activity (2.6\u20133.2)",
  "moderate-disease-activity": "Moderate Activity (>3.2\u20135.1)",
  "high-disease-activity": "High Activity (>5.1)"
};

export const BAND_SEVERITIES = {
  "remission": "risk-low",
  "low-disease-activity": "risk-low",
  "moderate-disease-activity": "risk-moderate",
  "high-disease-activity": "risk-high"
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
  "ra": {
    "tenderJointCount28": null,
    "swollenJointCount28": null,
    "esrMmHr": null,
    "patientGlobalVasMm": null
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
