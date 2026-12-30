// Types, defaults, and display labels for Adult Safeguarding Referral (Care Act 2014 s.42).

export const BAND_LABELS = {
  "no-safeguarding-action": "No Safeguarding Action",
  "early-help-and-support": "Early Help / Care Support",
  "section-42-referral": "Statutory s.42 Referral",
  "immediate-emergency": "Immediate Emergency (999 + s.42)"
};

export const BAND_SEVERITIES = {
  "no-safeguarding-action": "risk-low",
  "early-help-and-support": "risk-moderate",
  "section-42-referral": "risk-high",
  "immediate-emergency": "risk-high"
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
  "s42": {
    "hasCareNeeds": "",
    "experiencingAbuseOrNeglect": "",
    "unableToProtectSelf": "",
    "abuseType": ""
  },
  "risk": {
    "immediateDanger": "",
    "suspectedCrime": "",
    "othersAtRisk": "",
    "coercionOrDuress": ""
  },
  "msp": {
    "adultConsentGiven": "",
    "desiredOutcome": ""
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
