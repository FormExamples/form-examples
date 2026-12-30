import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ADA-2026-0001',
    patientIdentifier: 'ADA-6101',
    patientName: 'Jordan Lee',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'ready-to-implement',
    flagCount: 0
  },
  {
    id: 'ADA-2026-0002',
    patientIdentifier: 'ADA-6102',
    patientName: 'Taylor Kim',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'interactive-process-pending',
    flagCount: 1
  },
  {
    id: 'ADA-2026-0003',
    patientIdentifier: 'ADA-6103',
    patientName: 'Morgan Cruz',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'legal-alternative-review',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ADA-2026-0001',
    data: {
      context: {
        clinicianName: 'A. Rivera (ADA Coordinator)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'human-resources'
      },
      identification: {
        patientIdentifier: 'ADA-6101'
      },
      request: {
        functionalLimitation:
          'Sensory overload in open-plan office affecting sustained concentration.',
        requestedAccommodation:
          'Quiet workstation or noise-cancelling headset + 2 remote days/week.',
        affectsEssentialFunctions: 'yes'
      },
      review: {
        interactiveDialogueHeld: 'yes',
        undueHardshipClaimed: 'no',
        confidentialFileSeparated: 'yes'
      },
      note: {
        clinicalNotes: 'Agreed for 6-month trial with 60-day check-in.'
      }
    }
  },
  {
    id: 'ADA-2026-0002',
    data: {
      context: {
        clinicianName: 'A. Rivera (ADA Coordinator)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'human-resources'
      },
      identification: {
        patientIdentifier: 'ADA-6101'
      },
      request: {
        functionalLimitation:
          'Sensory overload in open-plan office affecting sustained concentration.',
        requestedAccommodation:
          'Quiet workstation or noise-cancelling headset + 2 remote days/week.',
        affectsEssentialFunctions: 'yes'
      },
      review: {
        interactiveDialogueHeld: 'no',
        undueHardshipClaimed: 'no',
        confidentialFileSeparated: 'yes'
      },
      note: {
        clinicalNotes: 'Agreed for 6-month trial with 60-day check-in.'
      }
    }
  },
  {
    id: 'ADA-2026-0003',
    data: {
      context: {
        clinicianName: 'A. Rivera (ADA Coordinator)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'human-resources'
      },
      identification: {
        patientIdentifier: 'ADA-6101'
      },
      request: {
        functionalLimitation:
          'Sensory overload in open-plan office affecting sustained concentration.',
        requestedAccommodation:
          'Quiet workstation or noise-cancelling headset + 2 remote days/week.',
        affectsEssentialFunctions: 'yes'
      },
      review: {
        interactiveDialogueHeld: 'yes',
        undueHardshipClaimed: 'yes',
        confidentialFileSeparated: 'no'
      },
      note: {
        clinicalNotes: 'Agreed for 6-month trial with 60-day check-in.'
      }
    }
  }
];
