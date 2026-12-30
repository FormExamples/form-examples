import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'SBR-2026-0001',
    patientIdentifier: 'SBR-4301',
    patientName: 'George Hill',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'routine-complete',
    flagCount: 0
  },
  {
    id: 'SBR-2026-0002',
    patientIdentifier: 'SBR-4302',
    patientName: 'Pat Owen',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'urgent-handover',
    flagCount: 2
  },
  {
    id: 'SBR-2026-0003',
    patientIdentifier: 'SBR-4303',
    patientName: 'Derek Cole',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'immediate-escalation',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'SBR-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr J. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:30',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'SBR-4301'
      },
      sbar: {
        situation: 'Handover of stable 68M on Ward 4B post-pneumonia treatment.',
        background: 'Admitted 3 days ago with CAP (CURB-65 2); afebrile 24h on oral amoxicillin.',
        assessment: 'NEWS2 0, clinically improving, SpO2 97% on room air.',
        recommendation: 'Continue oral antibiotics; review discharge home tomorrow morning.'
      },
      escalation: {
        urgencyLevel: 'routine-shift-handover',
        readBackConfirmed: 'yes',
        criticalResultsPending: 'no'
      },
      note: {
        clinicalNotes: 'Handed over to night SHO Dr K. Patel.'
      }
    }
  },
  {
    id: 'SBR-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr J. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:30',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'SBR-4301'
      },
      sbar: {
        situation: 'Handover of stable 68M on Ward 4B post-pneumonia treatment.',
        background: 'Admitted 3 days ago with CAP (CURB-65 2); afebrile 24h on oral amoxicillin.',
        assessment: 'NEWS2 0, clinically improving, SpO2 97% on room air.',
        recommendation: 'Continue oral antibiotics; review discharge home tomorrow morning.'
      },
      escalation: {
        urgencyLevel: 'urgent-within-30m',
        readBackConfirmed: 'no',
        criticalResultsPending: 'yes'
      },
      note: {
        clinicalNotes: 'Handed over to night SHO Dr K. Patel.'
      }
    }
  },
  {
    id: 'SBR-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr J. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:30',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'SBR-4301'
      },
      sbar: {
        situation: 'Handover of stable 68M on Ward 4B post-pneumonia treatment.',
        background: 'Admitted 3 days ago with CAP (CURB-65 2); afebrile 24h on oral amoxicillin.',
        assessment: 'NEWS2 0, clinically improving, SpO2 97% on room air.',
        recommendation: 'Continue oral antibiotics; review discharge home tomorrow morning.'
      },
      escalation: {
        urgencyLevel: 'immediate-emergency',
        readBackConfirmed: 'yes',
        criticalResultsPending: 'no'
      },
      note: {
        clinicalNotes: 'Handed over to night SHO Dr K. Patel.'
      }
    }
  }
];
