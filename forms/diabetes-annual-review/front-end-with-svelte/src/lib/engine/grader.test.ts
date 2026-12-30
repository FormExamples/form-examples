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
  glycaemia: {
    hba1cBand: '',
    severeHypoglycaemia: ''
  },
  cardiorenal: {
    bpControlled: '',
    albuminuriaPresent: ''
  },
  screening: {
    footRiskStatus: '',
    retinalScreeningCurrent: '',
    lipidsAndStatinReviewed: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'on-target',
    description: 'HbA1c on target, normotensive, low foot risk, all screenings current.',
    state: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: 'at-target',
        severeHypoglycaemia: 'no'
      },
      cardiorenal: {
        bpControlled: 'yes',
        albuminuriaPresent: 'no'
      },
      screening: {
        footRiskStatus: 'low',
        retinalScreeningCurrent: 'yes',
        lipidsAndStatinReviewed: 'yes'
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  },
  {
    name: 'needs-intensification',
    description:
      'HbA1c 59-75, BP uncontrolled, and moderate foot risk \u2014 needs intensification (score 4).',
    state: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: '59-75',
        severeHypoglycaemia: 'no'
      },
      cardiorenal: {
        bpControlled: 'no',
        albuminuriaPresent: 'no'
      },
      screening: {
        footRiskStatus: 'high-moderate',
        retinalScreeningCurrent: 'yes',
        lipidsAndStatinReviewed: 'yes'
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  },
  {
    name: 'high-risk-ulcer-hypo',
    description:
      'HbA1c >75, severe hypoglycaemia, active foot ulcer, albuminuria \u2014 urgent MDT review.',
    state: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: 'over-75',
        severeHypoglycaemia: 'yes'
      },
      cardiorenal: {
        bpControlled: 'no',
        albuminuriaPresent: 'yes'
      },
      screening: {
        footRiskStatus: 'active-ulcer',
        retinalScreeningCurrent: 'no',
        lipidsAndStatinReviewed: 'no'
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Unanswered fields \u2014 withheld on-target classification.',
    state: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: '',
        severeHypoglycaemia: ''
      },
      cardiorenal: {
        bpControlled: '',
        albuminuriaPresent: ''
      },
      screening: {
        footRiskStatus: '',
        retinalScreeningCurrent: '',
        lipidsAndStatinReviewed: ''
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  }
];

describe('Diabetes Annual Review scoring engine', () => {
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
