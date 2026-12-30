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
  cci: {
    ageBand: '',
    miOrChfOrPvd: '',
    cvaDementiaCopd: '',
    diabetesTier: '',
    liverTier: '',
    renalDisease: '',
    hemiplegia: '',
    malignancyTier: '',
    aids: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'zero-comorbidity',
    description: 'Under 50 with zero comorbidities \u2014 CCI 0.',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'inpatient'
      },
      identification: {
        patientIdentifier: 'CCI-3601'
      },
      cci: {
        ageBand: 'under-50',
        miOrChfOrPvd: '0',
        cvaDementiaCopd: '0',
        diabetesTier: 'none',
        liverTier: 'none',
        renalDisease: 'no',
        hemiplegia: 'no',
        malignancyTier: 'none',
        aids: 'no'
      },
      note: {
        clinicalNotes: 'No significant comorbidities.'
      }
    }
  },
  {
    name: 'mild-cci-2',
    description: 'Age 50\u201359 + uncomplicated diabetes \u2014 CCI 2.',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'inpatient'
      },
      identification: {
        patientIdentifier: 'CCI-3601'
      },
      cci: {
        ageBand: '50-59',
        miOrChfOrPvd: '0',
        cvaDementiaCopd: '0',
        diabetesTier: 'uncomplicated',
        liverTier: 'none',
        renalDisease: 'no',
        hemiplegia: 'no',
        malignancyTier: 'none',
        aids: 'no'
      },
      note: {
        clinicalNotes: 'No significant comorbidities.'
      }
    }
  },
  {
    name: 'moderate-cci-4',
    description: 'Age 60\u201369 + 1 CV + 1 systemic \u2014 CCI 4.',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'inpatient'
      },
      identification: {
        patientIdentifier: 'CCI-3601'
      },
      cci: {
        ageBand: '60-69',
        miOrChfOrPvd: '1',
        cvaDementiaCopd: '1',
        diabetesTier: 'none',
        liverTier: 'none',
        renalDisease: 'no',
        hemiplegia: 'no',
        malignancyTier: 'none',
        aids: 'no'
      },
      note: {
        clinicalNotes: 'No significant comorbidities.'
      }
    }
  },
  {
    name: 'very-high-tiers-a',
    description:
      'Age 70\u201379 + 2 CV + 2 systemic + end-organ DM + mild liver + CKD + hemiplegia + localized cancer.',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'inpatient'
      },
      identification: {
        patientIdentifier: 'CCI-3601'
      },
      cci: {
        ageBand: '70-79',
        miOrChfOrPvd: '2',
        cvaDementiaCopd: '2',
        diabetesTier: 'end-organ-damage',
        liverTier: 'mild',
        renalDisease: 'yes',
        hemiplegia: 'yes',
        malignancyTier: 'localized-or-haem',
        aids: 'no'
      },
      note: {
        clinicalNotes: 'No significant comorbidities.'
      }
    }
  },
  {
    name: 'very-high-tiers-b',
    description: 'Age >=80 + 3 CV + 3+ systemic + severe liver + metastatic cancer + AIDS.',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'inpatient'
      },
      identification: {
        patientIdentifier: 'CCI-3601'
      },
      cci: {
        ageBand: '80-plus',
        miOrChfOrPvd: '3',
        cvaDementiaCopd: '3-plus',
        diabetesTier: 'none',
        liverTier: 'moderate-severe',
        renalDisease: 'no',
        hemiplegia: 'no',
        malignancyTier: 'metastatic',
        aids: 'yes'
      },
      note: {
        clinicalNotes: 'No significant comorbidities.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All Charlson fields blank \u2014 withheld clearance.',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'inpatient'
      },
      identification: {
        patientIdentifier: 'CCI-3601'
      },
      cci: {
        ageBand: '',
        miOrChfOrPvd: '',
        cvaDementiaCopd: '',
        diabetesTier: '',
        liverTier: '',
        renalDisease: '',
        hemiplegia: '',
        malignancyTier: '',
        aids: ''
      },
      note: {
        clinicalNotes: 'No significant comorbidities.'
      }
    }
  }
];

describe('Charlson Comorbidity Index (Age-Adjusted CCI) scoring engine', () => {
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
