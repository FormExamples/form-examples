import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MME-2026-0001',
    patientIdentifier: 'MME-9001',
    patientName: 'Paul Reid',
    assessedDate: '2026-08-22',
    score: 30.0,
    riskBand: 'lower-opioid-burden',
    flagCount: 0
  },
  {
    id: 'MME-2026-0002',
    patientIdentifier: 'MME-9002',
    patientName: 'Karen Bell',
    assessedDate: '2026-08-22',
    score: 60.0,
    riskBand: 'elevated-risk-50-to-89',
    flagCount: 1
  },
  {
    id: 'MME-2026-0003',
    patientIdentifier: 'MME-9003',
    patientName: 'Mark Shaw',
    assessedDate: '2026-08-22',
    score: 120.0,
    riskBand: 'high-overdose-risk-90-plus',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MME-2026-0001',
    data: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'MME-9001'
      },
      opioid: {
        opioidAgent: 'morphine-oral',
        dailyDoseAmount: 30,
        concurrentBenzodiazepine: 'no'
      },
      note: {
        clinicalNotes: 'Short-course postoperative analgesia.'
      }
    }
  },
  {
    id: 'MME-2026-0002',
    data: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'MME-9001'
      },
      opioid: {
        opioidAgent: 'oxycodone-oral',
        dailyDoseAmount: 40,
        concurrentBenzodiazepine: 'no'
      },
      note: {
        clinicalNotes: 'Short-course postoperative analgesia.'
      }
    }
  },
  {
    id: 'MME-2026-0003',
    data: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'MME-9001'
      },
      opioid: {
        opioidAgent: 'fentanyl-patch-mcg-hr',
        dailyDoseAmount: 50,
        concurrentBenzodiazepine: 'yes'
      },
      note: {
        clinicalNotes: 'Short-course postoperative analgesia.'
      }
    }
  }
];
