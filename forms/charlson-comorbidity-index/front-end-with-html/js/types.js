// Types, defaults, and display labels for Charlson Comorbidity Index (Age-Adjusted CCI).

export const BAND_LABELS = {
  "no-comorbidity": "No Comorbidity (0)",
  "mild-comorbidity": "Mild (1\u20132)",
  "moderate-high-comorbidity": "Moderate\u2013High (3\u20134)",
  "very-high-comorbidity": "Very High (>=5)"
};

export const BAND_SEVERITIES = {
  "no-comorbidity": "risk-low",
  "mild-comorbidity": "risk-low",
  "moderate-high-comorbidity": "risk-moderate",
  "very-high-comorbidity": "risk-high"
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
  "cci": {
    "ageBand": "",
    "miOrChfOrPvd": "",
    "cvaDementiaCopd": "",
    "diabetesTier": "",
    "liverTier": "",
    "renalDisease": "",
    "hemiplegia": "",
    "malignancyTier": "",
    "aids": ""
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
