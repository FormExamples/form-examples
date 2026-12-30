// Declarative priority classification rules for the Prescription Request
// form. Mirrors `src/lib/engine/prescription-rules.ts`. Each rule has an
// `evaluate(data)` function returning true when the rule applies.

/** @type {import('./types.js').PrescriptionRule[]} */
const prescriptionRules = [
  // ─── EMERGENCY ────────────────────────────────────────
  {
    id: 'RX-EM-001',
    category: 'Emergency',
    description: 'Emergency prescription request',
    priorityLevel: 'emergency',
    evaluate: (d) => d.requestType.isEmergency === 'yes'
  },

  // ─── SUBSTITUTION RESTRICTIONS ────────────────────────
  {
    id: 'RX-SUB-001',
    category: 'Substitution',
    description: 'No brand substitution allowed',
    priorityLevel: 'urgent',
    evaluate: (d) => d.substitutionOptions.allowBrandSubstitution === 'no'
  },
  {
    id: 'RX-SUB-002',
    category: 'Substitution',
    description: 'No generic substitution allowed',
    priorityLevel: 'urgent',
    evaluate: (d) => d.substitutionOptions.allowGenericSubstitution === 'no'
  },
  {
    id: 'RX-SUB-003',
    category: 'Substitution',
    description: 'No dosage adjustment allowed',
    priorityLevel: 'urgent',
    evaluate: (d) => d.substitutionOptions.allowDosageAdjustment === 'no'
  },

  // ─── COMPLETENESS ────────────────────────────────────
  {
    id: 'RX-CMP-001',
    category: 'Completeness',
    description: 'Clinician contact information missing',
    priorityLevel: 'urgent',
    evaluate: (d) =>
      d.clinicianInformation.phone.trim() === '' &&
      d.clinicianInformation.email.trim() === ''
  },
  {
    id: 'RX-CMP-002',
    category: 'Completeness',
    description: 'Patient contact information missing',
    priorityLevel: 'urgent',
    evaluate: (d) =>
      d.patientInformation.phone.trim() === '' &&
      d.patientInformation.email.trim() === ''
  },
  {
    id: 'RX-CMP-003',
    category: 'Completeness',
    description: 'Medication name not provided',
    priorityLevel: 'urgent',
    evaluate: (d) => d.prescriptionDetails.medicationName.trim() === ''
  },
  {
    id: 'RX-CMP-004',
    category: 'Completeness',
    description: 'Dosage not specified',
    priorityLevel: 'urgent',
    evaluate: (d) => d.prescriptionDetails.dosage.trim() === ''
  },
  {
    id: 'RX-CMP-005',
    category: 'Completeness',
    description: 'Emergency status not specified',
    priorityLevel: 'urgent',
    evaluate: (d) => d.requestType.isEmergency === ''
  },
  {
    id: 'RX-CMP-006',
    category: 'Completeness',
    description: 'Brand substitution preference not specified',
    priorityLevel: 'urgent',
    evaluate: (d) => d.substitutionOptions.allowBrandSubstitution === ''
  },
  {
    id: 'RX-CMP-007',
    category: 'Completeness',
    description: 'Generic substitution preference not specified',
    priorityLevel: 'urgent',
    evaluate: (d) => d.substitutionOptions.allowGenericSubstitution === ''
  },
  {
    id: 'RX-CMP-008',
    category: 'Completeness',
    description: 'Dosage adjustment preference not specified',
    priorityLevel: 'urgent',
    evaluate: (d) => d.substitutionOptions.allowDosageAdjustment === ''
  },

  // ─── REQUEST TYPE ─────────────────────────────────────
  {
    id: 'RX-NEW-001',
    category: 'Request Type',
    description: 'New prescription (not a refill)',
    priorityLevel: 'routine',
    evaluate: (d) => d.requestType.isNewPrescription === 'yes'
  }
];

export { prescriptionRules };
