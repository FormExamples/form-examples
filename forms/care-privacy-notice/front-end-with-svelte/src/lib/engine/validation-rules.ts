import type { ValidationRule } from './types.js';

/** Text counts as given only when it is more than spaces. */
function given(value: string | null | undefined): boolean {
  return (value ?? '').trim() !== '';
}

// What a complete record needs. UK GDPR Article 13(1)(a) and (b) say the notice
// must name the controller and give the data protection officer's contact details,
// so a notice without them is not complete, whoever has signed it.
export const validationRules: ValidationRule[] = [
  {
    id: 'REQ-PC-001',
    category: 'Practice configuration',
    description: 'Practice name is required',
    field: 'config.practiceName',
    answered: (d) => given(d.config.practiceName)
  },
  {
    id: 'REQ-PC-002',
    category: 'Practice configuration',
    description: 'Practice address is required',
    field: 'config.practiceAddress',
    answered: (d) => given(d.config.practiceAddress)
  },
  {
    id: 'REQ-PC-003',
    category: 'Practice configuration',
    description: 'Data Protection Officer name is required',
    field: 'config.dpoName',
    answered: (d) => given(d.config.dpoName)
  },
  {
    id: 'REQ-PC-004',
    category: 'Practice configuration',
    description: 'Data Protection Officer contact details are required',
    field: 'config.dpoContactDetails',
    answered: (d) => given(d.config.dpoContactDetails)
  },
  {
    id: 'REQ-AK-001',
    category: 'Acknowledgment',
    description: 'The patient has not ticked the acknowledgment box',
    field: 'acknowledgment.checked',
    answered: (d) => d.acknowledgment.checked === true
  },
  {
    id: 'REQ-AK-002',
    category: 'Acknowledgment',
    description: 'The patient’s full name is required',
    field: 'acknowledgment.patientName',
    answered: (d) => given(d.acknowledgment.patientName)
  },
  {
    id: 'REQ-AK-003',
    category: 'Acknowledgment',
    description: 'The date of acknowledgment is required',
    field: 'acknowledgment.date',
    answered: (d) => given(d.acknowledgment.date)
  }
];
