// Types, defaults, and display labels for WHO AUDIT — Alcohol Use Disorders Identification Test.

export const BAND_LABELS = {
  "low-risk-drinking": "Low Risk (0\u20137)",
  "increasing-risk-hazardous": "Increasing Risk (8\u201315)",
  "higher-risk-harmful": "Higher Risk / Harmful (16\u201319)",
  "possible-alcohol-dependence": "Possible Dependence (20\u201340)"
};

export const BAND_SEVERITIES = {
  "low-risk-drinking": "risk-low",
  "increasing-risk-hazardous": "risk-moderate",
  "higher-risk-harmful": "risk-high",
  "possible-alcohol-dependence": "risk-high"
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
  "aud": {
    "q1Frequency": "",
    "q2TypicalUnits": "",
    "q3BingeFreq": "",
    "q4ImpairedControl": "",
    "q5FailedExpectations": "",
    "q6MorningDrink": "",
    "q7GuiltRemorse": "",
    "q8Blackouts": "",
    "q9AlcoholInjury": "",
    "q10OthersConcerned": ""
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
