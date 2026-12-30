import { describe, expect, it } from 'vitest';
import { calculateGrade } from './grader.js';

const blankState = {
  context: {
    clinicianName: '',
    clinicianRole: '',
    assessedAt: '',
    careSetting: ''
  },
  identification: {
    patientIdentifier: ''
  },
  noids: {
    diseaseUrgency: '',
    highRiskSetting: '',
    isolationImplemented: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'not-notifiable-0',
    description: 'Non-notifiable viral URTI.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: 'not-notifiable',
        highRiskSetting: 'no',
        isolationImplemented: 'yes'
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  },
  {
    name: 'routine-3-day-2',
    description: 'Suspected scarlet fever isolated -> 3-day written NOIDS.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: 'routine-3-day',
        highRiskSetting: 'no',
        isolationImplemented: 'yes'
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  },
  {
    name: 'urgent-measles-unisolated-9',
    description:
      'Suspected measles in nursery child not yet isolated -> URGENT HPT phone call + isolation alert.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: 'urgent-phone',
        highRiskSetting: 'yes',
        isolationImplemented: 'no'
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank NOIDS \u2014 withheld non-notifiable clearance.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: '',
        highRiskSetting: '',
        isolationImplemented: ''
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  }
];

describe('UK Notifiable Infectious Disease Report (UKHSA NOIDS) scoring engine', () => {
  it('withholds reassuring classification on a blank assessment', () => {
    const result = calculateGrade(blankState as never);
    expect(result.complete).toBe(false);
    expect(result.provisional).toBe(true);
    expect(result.missingItems.length).toBeGreaterThan(0);
    expect((result.flaggedIssues ?? []).some((f) => f.category === 'incomplete-assessment')).toBe(
      true
    );
  });

  for (const persona of personas) {
    it(`grades persona: ${persona.name}`, () => {
      const result = calculateGrade(persona.state as never);
      expect(result.riskBand).toBeDefined();
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});
