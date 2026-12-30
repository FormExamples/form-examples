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
  medical: {
    inpatientCare: '',
    incapacityPlusTreatment: '',
    pregnancyOrPrenatal: '',
    chronicCondition: '',
    permanentOrMultipleTreatments: ''
  },
  work: {
    unableEssentialFunctions: '',
    leaveScheduleType: '',
    ginaGeneticInfoExcluded: '',
    providerSigned: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'certified-inpatient',
    description: 'Signed certification for inpatient surgery + continuous leave \u2014 certified.',
    state: {
      context: {
        clinicianName: 'Dr M. Alvarez MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'outpatient-clinic'
      },
      identification: {
        patientIdentifier: 'EMP-5101'
      },
      medical: {
        inpatientCare: 'yes',
        incapacityPlusTreatment: 'yes',
        pregnancyOrPrenatal: 'no',
        chronicCondition: 'no',
        permanentOrMultipleTreatments: 'no'
      },
      work: {
        unableEssentialFunctions: 'yes',
        leaveScheduleType: 'continuous',
        providerSigned: 'yes',
        ginaGeneticInfoExcluded: 'yes'
      },
      note: {
        clinicalNotes: 'Post-surgical recovery requiring 4 weeks continuous leave.'
      }
    }
  },
  {
    name: 'not-qualifying',
    description:
      'Minor cold not meeting any serious-health-condition category \u2014 does not meet threshold.',
    state: {
      context: {
        clinicianName: 'Dr M. Alvarez MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'outpatient-clinic'
      },
      identification: {
        patientIdentifier: 'EMP-5101'
      },
      medical: {
        inpatientCare: 'no',
        incapacityPlusTreatment: 'no',
        pregnancyOrPrenatal: 'no',
        chronicCondition: 'no',
        permanentOrMultipleTreatments: 'no'
      },
      work: {
        unableEssentialFunctions: 'no',
        leaveScheduleType: 'none',
        providerSigned: 'yes',
        ginaGeneticInfoExcluded: 'yes'
      },
      note: {
        clinicalNotes: 'Post-surgical recovery requiring 4 weeks continuous leave.'
      }
    }
  },
  {
    name: 'unsigned-gina-warning',
    description: 'Chronic condition certified but unsigned and GINA warning triggered.',
    state: {
      context: {
        clinicianName: 'Dr M. Alvarez MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'outpatient-clinic'
      },
      identification: {
        patientIdentifier: 'EMP-5101'
      },
      medical: {
        inpatientCare: 'no',
        incapacityPlusTreatment: 'no',
        pregnancyOrPrenatal: 'yes',
        chronicCondition: 'yes',
        permanentOrMultipleTreatments: 'yes'
      },
      work: {
        unableEssentialFunctions: 'yes',
        leaveScheduleType: 'intermittent',
        providerSigned: 'no',
        ginaGeneticInfoExcluded: 'no'
      },
      note: {
        clinicalNotes: 'Post-surgical recovery requiring 4 weeks continuous leave.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All WH-380-E items blank \u2014 withheld certification status.',
    state: {
      context: {
        clinicianName: 'Dr M. Alvarez MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'outpatient-clinic'
      },
      identification: {
        patientIdentifier: 'EMP-5101'
      },
      medical: {
        inpatientCare: '',
        incapacityPlusTreatment: '',
        pregnancyOrPrenatal: '',
        chronicCondition: '',
        permanentOrMultipleTreatments: ''
      },
      work: {
        unableEssentialFunctions: '',
        leaveScheduleType: '',
        providerSigned: '',
        ginaGeneticInfoExcluded: ''
      },
      note: {
        clinicalNotes: 'Post-surgical recovery requiring 4 weeks continuous leave.'
      }
    }
  }
];

describe('United States FMLA Medical Certification (Form WH-380-E) scoring engine', () => {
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
