// Types, defaults, and display labels for WHO Adult ADHD Self-Report Scale (ASRS v1.1).

export const BAND_LABELS = {
  "unlikely-adult-adhd": "Unlikely (0\u20131 Part A)",
  "borderline-adhd-screen": "Borderline (2\u20133 Part A)",
  "highly-consistent-with-adhd": "Positive Screen (4\u20136 Part A)"
};

export const BAND_SEVERITIES = {
  "unlikely-adult-adhd": "risk-low",
  "borderline-adhd-screen": "risk-moderate",
  "highly-consistent-with-adhd": "risk-high"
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
  "asrs": {
    "a1WrapUpDetails": "",
    "a2Organization": "",
    "a3Appointments": "",
    "a4AvoidThoughtTasks": "",
    "a5Fidget": "",
    "a6OverlyActive": "",
    "partBShadedCount": ""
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
