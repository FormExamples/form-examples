import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'BIS-2026-0001',
    patientIdentifier: 'PAN-9501',
    patientName: 'Karen Bell',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-mortality-risk',
    flagCount: 0
  },
  {
    id: 'BIS-2026-0002',
    patientIdentifier: 'PAN-9502',
    patientName: 'Simon Fox',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'moderate-risk',
    flagCount: 0
  },
  {
    id: 'BIS-2026-0003',
    patientIdentifier: 'PAN-9503',
    patientName: 'Edward Cole',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'high-mortality-risk',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'BIS-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr P. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PAN-9501'
      },
      bisap: {
        bunElevated: 'no',
        impairedMentalStatus: 'no',
        sirsCriteriaMet: 'no',
        ageOver60: 'no',
        pleuralEffusion: 'no'
      },
      note: {
        clinicalNotes: 'Mild gallstone pancreatitis, alert and well perfused.'
      }
    }
  },
  {
    id: 'BIS-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr P. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PAN-9501'
      },
      bisap: {
        bunElevated: 'no',
        impairedMentalStatus: 'no',
        sirsCriteriaMet: 'yes',
        ageOver60: 'yes',
        pleuralEffusion: 'no'
      },
      note: {
        clinicalNotes: 'Mild gallstone pancreatitis, alert and well perfused.'
      }
    }
  },
  {
    id: 'BIS-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr P. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PAN-9501'
      },
      bisap: {
        bunElevated: 'yes',
        impairedMentalStatus: 'yes',
        sirsCriteriaMet: 'yes',
        ageOver60: 'yes',
        pleuralEffusion: 'yes'
      },
      note: {
        clinicalNotes: 'Mild gallstone pancreatitis, alert and well perfused.'
      }
    }
  }
];
