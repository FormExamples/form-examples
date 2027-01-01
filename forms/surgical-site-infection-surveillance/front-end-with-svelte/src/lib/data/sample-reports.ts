import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'SSI-2026-0001',
    patientIdentifier: 'SSI-6201',
    patientName: 'Peter Hill',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'no-ssi-identified',
    flagCount: 0
  },
  {
    id: 'SSI-2026-0002',
    patientIdentifier: 'SSI-6202',
    patientName: 'Lucy Wood',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'superficial-incisional-ssi',
    flagCount: 0
  },
  {
    id: 'SSI-2026-0003',
    patientIdentifier: 'SSI-6203',
    patientName: 'Keith Gray',
    assessedDate: '2026-08-22',
    score: 10,
    riskBand: 'deep-or-organ-space-ssi',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'SSI-2026-0001',
    data: {
      context: {
        clinicianName: 'RN M. Bell',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'infection-control'
      },
      identification: {
        patientIdentifier: 'SSI-6201'
      },
      ssi: {
        purulentDrainage: 'no',
        positiveMicrobiology: 'no',
        deepOrOrganInvolvement: 'none',
        prostheticImplantPresent: 'no'
      },
      note: {
        clinicalNotes: 'Clean healed laparoscopic incision at Day 30.'
      }
    }
  },
  {
    id: 'SSI-2026-0002',
    data: {
      context: {
        clinicianName: 'RN M. Bell',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'infection-control'
      },
      identification: {
        patientIdentifier: 'SSI-6201'
      },
      ssi: {
        purulentDrainage: 'no',
        positiveMicrobiology: 'yes',
        deepOrOrganInvolvement: 'superficial-only',
        prostheticImplantPresent: 'no'
      },
      note: {
        clinicalNotes: 'Clean healed laparoscopic incision at Day 30.'
      }
    }
  },
  {
    id: 'SSI-2026-0003',
    data: {
      context: {
        clinicianName: 'RN M. Bell',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'infection-control'
      },
      identification: {
        patientIdentifier: 'SSI-6201'
      },
      ssi: {
        purulentDrainage: 'yes',
        positiveMicrobiology: 'no',
        deepOrOrganInvolvement: 'deep-incisional',
        prostheticImplantPresent: 'no'
      },
      note: {
        clinicalNotes: 'Clean healed laparoscopic incision at Day 30.'
      }
    }
  }
];
