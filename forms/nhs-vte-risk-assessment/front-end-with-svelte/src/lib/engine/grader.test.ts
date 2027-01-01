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
  vte: {
    reducedMobility: '',
    majorSurgeryOrTrauma: '',
    patientVteRiskFactors: '',
    activeBleedingOrCoagulopathy: '',
    neurosurgeryLumbarOrStroke: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-mobile',
    description: 'Mobile admission with no VTE or bleeding risk factors.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'acute-admission'
      },
      identification: {
        patientIdentifier: 'VTE-5901'
      },
      vte: {
        reducedMobility: 'no',
        majorSurgeryOrTrauma: 'no',
        patientVteRiskFactors: 'no',
        activeBleedingOrCoagulopathy: 'no',
        neurosurgeryLumbarOrStroke: 'no'
      },
      note: {
        clinicalNotes: 'Day-case ambulatory admission, mobile.'
      }
    }
  },
  {
    name: 'pharmacological-lmwh',
    description: 'Reduced mobility + age >60, zero bleeding risks -> prescribe LMWH.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'acute-admission'
      },
      identification: {
        patientIdentifier: 'VTE-5901'
      },
      vte: {
        reducedMobility: 'yes',
        majorSurgeryOrTrauma: 'no',
        patientVteRiskFactors: 'yes',
        activeBleedingOrCoagulopathy: 'no',
        neurosurgeryLumbarOrStroke: 'no'
      },
      note: {
        clinicalNotes: 'Day-case ambulatory admission, mobile.'
      }
    }
  },
  {
    name: 'mechanical-bleeding-contraindication',
    description: 'High VTE risk + active bleeding & acute stroke -> mechanical prophylaxis only.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'acute-admission'
      },
      identification: {
        patientIdentifier: 'VTE-5901'
      },
      vte: {
        reducedMobility: 'yes',
        majorSurgeryOrTrauma: 'yes',
        patientVteRiskFactors: 'yes',
        activeBleedingOrCoagulopathy: 'yes',
        neurosurgeryLumbarOrStroke: 'yes'
      },
      note: {
        clinicalNotes: 'Day-case ambulatory admission, mobile.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank NHS VTE screen \u2014 withheld low-risk clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'acute-admission'
      },
      identification: {
        patientIdentifier: 'VTE-5901'
      },
      vte: {
        reducedMobility: '',
        majorSurgeryOrTrauma: '',
        patientVteRiskFactors: '',
        activeBleedingOrCoagulopathy: '',
        neurosurgeryLumbarOrStroke: ''
      },
      note: {
        clinicalNotes: 'Day-case ambulatory admission, mobile.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-mobile': ['low-vte-risk-no-prophylaxis', 0],
  'pharmacological-lmwh': ['pharmacological-prophylaxis-indicated', 2],
  'mechanical-bleeding-contraindication': ['mechanical-prophylaxis-bleeding-risk', 3],
  'incomplete-blank': ['', null]
};

describe('NHS National VTE Risk Assessment (NICE NG89) scoring engine', () => {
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
      expect([result.riskBand, result.score]).toEqual(expected[persona.name]);
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});

describe('patient without significantly reduced mobility', () => {
  const grade = (careSetting: string, activeBleedingOrCoagulopathy = 'no') =>
    calculateGrade({
      ...blankState,
      context: { careSetting },
      vte: {
        reducedMobility: 'no',
        majorSurgeryOrTrauma: 'no',
        patientVteRiskFactors: 'yes',
        activeBleedingOrCoagulopathy,
        neurosurgeryLumbarOrStroke: 'no'
      }
    } as never);
  const flagIds = (r: ReturnType<typeof calculateGrade>) =>
    (r.flaggedIssues ?? []).map((f) => f.id);

  it('does not advise LMWH for a medical patient', () => {
    const result = grade('acute-admission');
    expect(result.riskBand).toBe('low-vte-risk-no-prophylaxis');
    expect(result.score).toBe(1);
    expect(flagIds(result)).toEqual(['F-VTE-PAT-001']);
  });

  it('stays low risk for a medical patient with a bleeding risk', () => {
    expect(grade('acute-admission', 'yes').riskBand).toBe('low-vte-risk-no-prophylaxis');
  });

  it('keeps prophylaxis advice on an orthopaedic ward', () => {
    expect(grade('orthopaedics').riskBand).toBe('pharmacological-prophylaxis-indicated');
  });
});
