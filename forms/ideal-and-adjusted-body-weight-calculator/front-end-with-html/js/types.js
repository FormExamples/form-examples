// Types, defaults, and display labels for Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator.

export const BAND_LABELS = {
  "aligned-with-ibw": "Aligned with IBW",
  "use-actual-body-weight-underweight": "Underweight \u2014 Dose on Actual BW",
  "use-adjusted-body-weight": "Obesity \u2014 Dose on Adjusted BW"
};

export const BAND_SEVERITIES = {
  "aligned-with-ibw": "risk-low",
  "use-actual-body-weight-underweight": "risk-moderate",
  "use-adjusted-body-weight": "risk-moderate"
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
  "body": {
    "heightCm": null,
    "actualWeightKg": null,
    "sex": ""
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
