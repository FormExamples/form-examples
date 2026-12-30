// Synthetic demonstration rows derived from examples/personas.json.
export const sampleAssessments = [
  {
    "id": "POL-2026-0001",
    "patientIdentifier": "POL-5201",
    "patientName": "Martha King",
    "assessedDate": "2026-08-22",
    "score": 1,
    "riskBand": "valid-dnr-order",
    "flagCount": 0
  },
  {
    "id": "POL-2026-0002",
    "patientIdentifier": "POL-5202",
    "patientName": "Robert Hayes",
    "assessedDate": "2026-08-22",
    "score": 0,
    "riskBand": "valid-full-code",
    "flagCount": 0
  },
  {
    "id": "POL-2026-0003",
    "patientIdentifier": "POL-5203",
    "patientName": "Diane Lee",
    "assessedDate": "2026-08-22",
    "score": 2,
    "riskBand": "invalid-conflict-or-unsigned",
    "flagCount": 2
  }
];
