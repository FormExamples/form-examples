// Types, defaults, and display labels for Ankle-Brachial Pressure Index (ABPI / ABI) Calculator.

export const BAND_LABELS = {
  "normal-abpi": "Normal (0.90\u20131.30)",
  "mild-moderate-pad": "Mild\u2013Moderate PAD (0.50\u20130.89)",
  "severe-pad-cli": "Severe PAD / CLI (<0.50)",
  "non-compressible-calcified": "Non-Compressible (>1.30)"
};

export const BAND_SEVERITIES = {
  "normal-abpi": "risk-low",
  "mild-moderate-pad": "risk-moderate",
  "severe-pad-cli": "risk-high",
  "non-compressible-calcified": "risk-high"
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
  "doppler": {
    "leftBrachialMmHg": null,
    "rightBrachialMmHg": null,
    "highestAnkleMmHg": null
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
