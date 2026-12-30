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
  opioid: {
    opioidAgent: '',
    dailyDoseAmount: null,
    concurrentBenzodiazepine: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'lower-morphine-30',
    description: 'Oral morphine 30 mg/day, no benzo -> 30 MME/day.',
    state: {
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
    name: 'elevated-oxycodone-60',
    description: 'Oral oxycodone 40 mg/day -> 60 MME/day (naloxone alert).',
    state: {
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
    name: 'high-fentanyl-benzo-120',
    description: 'Fentanyl 50 mcg/hr patch + diazepam -> 120 MME/day (both high alerts).',
    state: {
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
  },
  {
    name: 'incomplete-blank',
    description: 'Blank opioid inputs \u2014 withheld lower-burden clearance.',
    state: {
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
        opioidAgent: '',
        dailyDoseAmount: null,
        concurrentBenzodiazepine: ''
      },
      note: {
        clinicalNotes: 'Short-course postoperative analgesia.'
      }
    }
  }
];

describe('Morphine Milligram Equivalents (MME/day) Calculator scoring engine', () => {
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
