import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'GOU-2026-0001',
    patientIdentifier: 'GOU-5701',
    patientName: 'Linda Ross',
    assessedDate: '2026-08-22',
    score: 0.0,
    riskBand: 'low-probability-gout',
    flagCount: 0
  },
  {
    id: 'GOU-2026-0002',
    patientIdentifier: 'GOU-5702',
    patientName: 'Peter Dunn',
    assessedDate: '2026-08-22',
    score: 5.5,
    riskBand: 'intermediate-consider-aspiration',
    flagCount: 1
  },
  {
    id: 'GOU-2026-0003',
    patientIdentifier: 'GOU-5703',
    patientName: 'Roger Cole',
    assessedDate: '2026-08-22',
    score: 13.0,
    riskBand: 'high-probability-gout',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'GOU-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'GOU-5701'
      },
      gout: {
        maleSex: 'no',
        previousAttack: 'no',
        onsetWithin1Day: 'no',
        jointRedness: 'no',
        firstMtpJoint: 'no',
        hypertensionOrCvd: 'no',
        uricAcidHigh: 'no'
      },
      note: {
        clinicalNotes: 'Subacute knee swelling, low gout probability.'
      }
    }
  },
  {
    id: 'GOU-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'GOU-5701'
      },
      gout: {
        maleSex: 'yes',
        previousAttack: 'yes',
        onsetWithin1Day: 'no',
        jointRedness: 'no',
        firstMtpJoint: 'no',
        hypertensionOrCvd: 'yes',
        uricAcidHigh: 'no'
      },
      note: {
        clinicalNotes: 'Subacute knee swelling, low gout probability.'
      }
    }
  },
  {
    id: 'GOU-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'GOU-5701'
      },
      gout: {
        maleSex: 'yes',
        previousAttack: 'yes',
        onsetWithin1Day: 'yes',
        jointRedness: 'yes',
        firstMtpJoint: 'yes',
        hypertensionOrCvd: 'yes',
        uricAcidHigh: 'yes'
      },
      note: {
        clinicalNotes: 'Subacute knee swelling, low gout probability.'
      }
    }
  }
];
