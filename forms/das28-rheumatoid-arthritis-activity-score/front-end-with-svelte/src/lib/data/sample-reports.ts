import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'DAS-2026-0001',
    patientIdentifier: 'RHE-5301',
    patientName: 'Helen Ford',
    assessedDate: '2026-08-22',
    score: 1.75,
    riskBand: 'remission',
    flagCount: 0
  },
  {
    id: 'DAS-2026-0002',
    patientIdentifier: 'RHE-5302',
    patientName: 'Susan Bell',
    assessedDate: '2026-08-22',
    score: 4.18,
    riskBand: 'moderate-disease-activity',
    flagCount: 0
  },
  {
    id: 'DAS-2026-0003',
    patientIdentifier: 'RHE-5303',
    patientName: 'Joan Kelly',
    assessedDate: '2026-08-22',
    score: 6.45,
    riskBand: 'high-disease-activity',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'DAS-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'RHE-5301'
      },
      ra: {
        tenderJointCount28: 0,
        swollenJointCount28: 0,
        esrMmHr: 10,
        patientGlobalVasMm: 10
      },
      note: {
        clinicalNotes: 'Sustained remission on methotrexate.'
      }
    }
  },
  {
    id: 'DAS-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'RHE-5301'
      },
      ra: {
        tenderJointCount28: 1,
        swollenJointCount28: 1,
        esrMmHr: 14,
        patientGlobalVasMm: 20
      },
      note: {
        clinicalNotes: 'Sustained remission on methotrexate.'
      }
    }
  },
  {
    id: 'DAS-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'RHE-5301'
      },
      ra: {
        tenderJointCount28: 4,
        swollenJointCount28: 3,
        esrMmHr: 24,
        patientGlobalVasMm: 45
      },
      note: {
        clinicalNotes: 'Sustained remission on methotrexate.'
      }
    }
  }
];
