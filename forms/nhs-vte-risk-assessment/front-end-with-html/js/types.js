// Types, defaults, and display labels for NHS National VTE Risk Assessment (NICE NG89).

export const BAND_LABELS = {
  "low-vte-risk-no-prophylaxis": "Low VTE Risk \u2014 Early Mobilization",
  "pharmacological-prophylaxis-indicated": "Prescribe Pharmacological Prophylaxis",
  "mechanical-prophylaxis-bleeding-risk": "Mechanical Prophylaxis Only (Bleeding Risk)"
};

export const BAND_SEVERITIES = {
  "low-vte-risk-no-prophylaxis": "risk-low",
  "pharmacological-prophylaxis-indicated": "risk-moderate",
  "mechanical-prophylaxis-bleeding-risk": "risk-high"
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
  "vte": {
    "reducedMobility": "",
    "majorSurgeryOrTrauma": "",
    "patientVteRiskFactors": "",
    "activeBleedingOrCoagulopathy": "",
    "neurosurgeryLumbarOrStroke": ""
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
