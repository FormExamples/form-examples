import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'SEP-2026-0001',
    patientIdentifier: 'SEP-3501',
    patientName: 'Thomas Bell',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'bundle-complete',
    flagCount: 0
  },
  {
    id: 'SEP-2026-0002',
    patientIdentifier: 'SEP-3502',
    patientName: 'Fiona Ward',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'bundle-incomplete-urgent',
    flagCount: 1
  },
  {
    id: 'SEP-2026-0003',
    patientIdentifier: 'SEP-3503',
    patientName: 'Henry Scott',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'bundle-breach-critical',
    flagCount: 3
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'SEP-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SEP-3501'
      },
      bundle: {
        oxygenGiven: 'completed',
        bloodCulturesTaken: 'completed',
        ivAntibioticsGiven: 'completed',
        ivFluidsStarted: 'completed',
        lactateMeasured: 'completed',
        urineOutputMonitored: 'completed'
      },
      note: {
        clinicalNotes: 'Red-flag sepsis identified at 13:15; all 6 elements delivered by 13:55.'
      }
    }
  },
  {
    id: 'SEP-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SEP-3501'
      },
      bundle: {
        oxygenGiven: 'not-applicable',
        bloodCulturesTaken: 'completed',
        ivAntibioticsGiven: 'completed',
        ivFluidsStarted: 'not-applicable',
        lactateMeasured: 'completed',
        urineOutputMonitored: 'completed'
      },
      note: {
        clinicalNotes: 'Red-flag sepsis identified at 13:15; all 6 elements delivered by 13:55.'
      }
    }
  },
  {
    id: 'SEP-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SEP-3501'
      },
      bundle: {
        oxygenGiven: 'completed',
        bloodCulturesTaken: 'completed',
        ivAntibioticsGiven: 'pending-or-missed',
        ivFluidsStarted: 'completed',
        lactateMeasured: 'completed',
        urineOutputMonitored: 'pending-or-missed'
      },
      note: {
        clinicalNotes: 'Red-flag sepsis identified at 13:15; all 6 elements delivered by 13:55.'
      }
    }
  }
];
