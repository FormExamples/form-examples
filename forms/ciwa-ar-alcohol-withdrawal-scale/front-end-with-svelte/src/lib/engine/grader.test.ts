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
  ciwa: {
    nauseaVomiting: '',
    tremor: '',
    paroxysmalSweats: '',
    anxiety: '',
    agitation: '',
    tactileDisturbances: '',
    auditoryDisturbances: '',
    visualDisturbances: '',
    headache: '',
    orientation: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'mild-0',
    description: 'No withdrawal symptoms \u2014 CIWA-Ar 0.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '0',
        tremor: '0',
        paroxysmalSweats: '0',
        anxiety: '0',
        agitation: '0',
        tactileDisturbances: '0',
        auditoryDisturbances: '0',
        visualDisturbances: '0',
        headache: '0',
        orientation: '0'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'moderate-15',
    description: 'Moderate tremor, anxiety, agitation, and disorientation >2d \u2014 CIWA-Ar 15.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '0',
        tremor: '4',
        paroxysmalSweats: '0',
        anxiety: '4',
        agitation: '4',
        tactileDisturbances: '0',
        auditoryDisturbances: '0',
        visualDisturbances: '0',
        headache: '0',
        orientation: '3'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'moderate-all-2s-and-1',
    description: 'Mild symptoms across all 9 domains plus uncertain date \u2014 CIWA-Ar 19.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '2',
        tremor: '2',
        paroxysmalSweats: '2',
        anxiety: '2',
        agitation: '2',
        tactileDisturbances: '2',
        auditoryDisturbances: '2',
        visualDisturbances: '2',
        headache: '2',
        orientation: '1'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'severe-all-4s-and-2',
    description:
      'Moderate symptoms across all 9 domains plus date disorientation <=2d \u2014 CIWA-Ar 38.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '4',
        tremor: '4',
        paroxysmalSweats: '4',
        anxiety: '4',
        agitation: '4',
        tactileDisturbances: '4',
        auditoryDisturbances: '4',
        visualDisturbances: '4',
        headache: '4',
        orientation: '2'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'severe-max-67',
    description:
      'Severe delirium tremens with hallucinations and complete disorientation \u2014 CIWA-Ar 67.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '7',
        tremor: '7',
        paroxysmalSweats: '7',
        anxiety: '7',
        agitation: '7',
        tactileDisturbances: '7',
        auditoryDisturbances: '7',
        visualDisturbances: '7',
        headache: '7',
        orientation: '4'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 10 items blank \u2014 withheld absent/mild band.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '',
        tremor: '',
        paroxysmalSweats: '',
        anxiety: '',
        agitation: '',
        tactileDisturbances: '',
        auditoryDisturbances: '',
        visualDisturbances: '',
        headache: '',
        orientation: ''
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  }
];

describe('CIWA-Ar Alcohol Withdrawal Scale scoring engine', () => {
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
