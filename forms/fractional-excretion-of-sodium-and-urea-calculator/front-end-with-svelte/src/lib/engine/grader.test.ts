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
  labs: {
    serumSodiumMmolL: null,
    urineSodiumMmolL: null,
    serumCreatinineUmolL: null,
    urineCreatinineMmolL: null,
    serumUreaMmolL: null,
    urineUreaMmolL: null,
    onDiuretics: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'prerenal-fena-low',
    description: 'Off diuretics, FENa 0.15% -> pre-renal azotaemia.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: 140,
        urineSodiumMmolL: 12,
        serumCreatinineUmolL: 180,
        urineCreatinineMmolL: 10,
        serumUreaMmolL: 14,
        urineUreaMmolL: 180,
        onDiuretics: 'no'
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  },
  {
    name: 'indeterminate-fena',
    description: 'Off diuretics, FENa 1.54% -> indeterminate AKI.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: 140,
        urineSodiumMmolL: 60,
        serumCreatinineUmolL: 180,
        urineCreatinineMmolL: 5.0,
        serumUreaMmolL: 14,
        urineUreaMmolL: 180,
        onDiuretics: 'no'
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  },
  {
    name: 'intrinsic-fena-atn',
    description: 'Off diuretics, FENa 4.5% -> intrinsic ATN.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: 140,
        urineSodiumMmolL: 70,
        serumCreatinineUmolL: 270,
        urineCreatinineMmolL: 3.0,
        serumUreaMmolL: 14,
        urineUreaMmolL: 180,
        onDiuretics: 'no'
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  },
  {
    name: 'diuretics-feurea-prerenal',
    description: 'On furosemide, FEUrea 23.1% -> pre-renal with diuretic flag.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: 140,
        urineSodiumMmolL: 12,
        serumCreatinineUmolL: 180,
        urineCreatinineMmolL: 10,
        serumUreaMmolL: 14,
        urineUreaMmolL: 180,
        onDiuretics: 'yes'
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  },
  {
    name: 'diuretics-feurea-indeterminate',
    description: 'On furosemide, FEUrea 42.9% -> indeterminate AKI.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: 140,
        urineSodiumMmolL: 12,
        serumCreatinineUmolL: 180,
        urineCreatinineMmolL: 3.0,
        serumUreaMmolL: 14,
        urineUreaMmolL: 100,
        onDiuretics: 'yes'
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  },
  {
    name: 'diuretics-feurea-atn',
    description: 'On furosemide, FEUrea 64.3% -> intrinsic ATN.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: 140,
        urineSodiumMmolL: 12,
        serumCreatinineUmolL: 180,
        urineCreatinineMmolL: 3.0,
        serumUreaMmolL: 14,
        urineUreaMmolL: 150,
        onDiuretics: 'yes'
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank AKI biochemistry \u2014 withheld pre-renal clearance.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: null,
        urineSodiumMmolL: null,
        serumCreatinineUmolL: null,
        urineCreatinineMmolL: null,
        serumUreaMmolL: null,
        urineUreaMmolL: null,
        onDiuretics: ''
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'prerenal-fena-low': ['pre-renal-azotaemia', 0.15],
  'indeterminate-fena': ['indeterminate-aki', 1.54],
  'intrinsic-fena-atn': ['intrinsic-renal-atn', 4.5],
  'diuretics-feurea-prerenal': ['pre-renal-azotaemia', 23.1],
  'diuretics-feurea-indeterminate': ['indeterminate-aki', 42.9],
  'diuretics-feurea-atn': ['intrinsic-renal-atn', 64.3],
  'incomplete-blank': ['', null]
};

describe('Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator scoring engine', () => {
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
