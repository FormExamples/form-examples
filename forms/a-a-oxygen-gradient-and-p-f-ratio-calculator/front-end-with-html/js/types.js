// Types, defaults, and display labels for A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator.

export const BAND_LABELS = {
  "normal-oxygenation": "Normal Oxygenation (P/F >300)",
  "mild-hypoxaemia-ards": "Mild Hypoxaemia / ARDS (201\u2013300)",
  "moderate-hypoxaemia-ards": "Moderate Hypoxaemia / ARDS (101\u2013200)",
  "severe-hypoxaemia-ards": "Severe Hypoxaemia / ARDS (<=100)"
};

export const BAND_SEVERITIES = {
  "normal-oxygenation": "risk-low",
  "mild-hypoxaemia-ards": "risk-moderate",
  "moderate-hypoxaemia-ards": "risk-high",
  "severe-hypoxaemia-ards": "risk-high"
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
  "gas": {
    "ageYears": null,
    "fio2Percent": null,
    "pao2MmHg": null,
    "paco2MmHg": null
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
