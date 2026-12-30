// Types, defaults, and display labels for UK Notifiable Infectious Disease Report (UKHSA NOIDS).

export const BAND_LABELS = {
  "not-statutorily-notifiable": "Not Statutorily Notifiable",
  "written-notification-within-3-days": "Written NOIDS Within 3 Days",
  "urgent-telephone-ukhsa-now": "URGENT \u2014 Telephone UKHSA HPT Now"
};

export const BAND_SEVERITIES = {
  "not-statutorily-notifiable": "risk-low",
  "written-notification-within-3-days": "risk-moderate",
  "urgent-telephone-ukhsa-now": "risk-high"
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
  "noids": {
    "diseaseUrgency": "",
    "highRiskSetting": "",
    "isolationImplemented": ""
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
