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
  cardio: {
    ageYears: null,
    restingHeartRateBpm: null,
    targetIntensityPct: null,
    onBetaBlocker: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'moderate-aerobic',
    description: '50y, RHR 65, 65% HRR -> Target HR 135 bpm.',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: 50,
        restingHeartRateBpm: 65,
        targetIntensityPct: 65,
        onBetaBlocker: 'no'
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  },
  {
    name: 'light-rehab-beta-blocker',
    description:
      '68y on bisoprolol, RHR 58, 50% HRR -> Target 109 bpm with beta-blocker Borg RPE flag.',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: 68,
        restingHeartRateBpm: 58,
        targetIntensityPct: 50,
        onBetaBlocker: 'yes'
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  },
  {
    name: 'vigorous-tachycardic',
    description: '35y, RHR 105, 85% HRR -> vigorous zone + resting tachycardia flag.',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: 35,
        restingHeartRateBpm: 105,
        targetIntensityPct: 85,
        onBetaBlocker: 'no'
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank HR inputs \u2014 withheld zone clearance.',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: null,
        restingHeartRateBpm: null,
        targetIntensityPct: null,
        onBetaBlocker: ''
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  }
];

describe('Target Heart Rate & Karvonen Training Zone Calculator scoring engine', () => {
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
