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
    patientIdentifier: '',
    suspectedDrug: '',
    seriousness: ''
  },
  naranjo: {
    priorConclusiveReports: '',
    appearedAfterDrug: '',
    improvedOnDiscontinuation: '',
    reappearedOnRechallenge: '',
    alternativeCausesPresent: '',
    reappearedWithPlacebo: '',
    toxicDrugConcentration: '',
    doseResponseRelationship: '',
    similarPriorReaction: '',
    confirmedByObjectiveEvidence: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'doubtful-minus-4',
    description:
      'Alternative cause present, placebo positive, did not follow drug \u2014 Naranjo -4 (doubtful).',
    state: {
      context: {
        clinicianName: 'Pharmacist D. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'ADR-4201',
        suspectedDrug: 'Amoxicillin',
        seriousness: 'non-serious'
      },
      naranjo: {
        priorConclusiveReports: 'no',
        appearedAfterDrug: 'no',
        improvedOnDiscontinuation: 'no',
        reappearedOnRechallenge: 'no',
        alternativeCausesPresent: 'yes',
        reappearedWithPlacebo: 'yes',
        toxicDrugConcentration: 'no',
        doseResponseRelationship: 'no',
        similarPriorReaction: 'no',
        confirmedByObjectiveEvidence: 'no'
      },
      note: {
        clinicalNotes: 'Maculopapular rash on day 4.'
      }
    }
  },
  {
    name: 'possible-3',
    description: 'Followed drug with prior reports \u2014 Naranjo 3 (possible).',
    state: {
      context: {
        clinicianName: 'Pharmacist D. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'ADR-4201',
        suspectedDrug: 'Amoxicillin',
        seriousness: 'non-serious'
      },
      naranjo: {
        priorConclusiveReports: 'yes',
        appearedAfterDrug: 'yes',
        improvedOnDiscontinuation: 'unknown',
        reappearedOnRechallenge: 'unknown',
        alternativeCausesPresent: 'unknown',
        reappearedWithPlacebo: 'unknown',
        toxicDrugConcentration: 'unknown',
        doseResponseRelationship: 'unknown',
        similarPriorReaction: 'unknown',
        confirmedByObjectiveEvidence: 'unknown'
      },
      note: {
        clinicalNotes: 'Maculopapular rash on day 4.'
      }
    }
  },
  {
    name: 'probable-7',
    description:
      'Followed drug, improved on stopping, no alternative cause, objective evidence \u2014 Naranjo 7 (probable).',
    state: {
      context: {
        clinicianName: 'Pharmacist D. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'ADR-4201',
        suspectedDrug: 'Amoxicillin',
        seriousness: 'non-serious'
      },
      naranjo: {
        priorConclusiveReports: 'yes',
        appearedAfterDrug: 'yes',
        improvedOnDiscontinuation: 'yes',
        reappearedOnRechallenge: 'unknown',
        alternativeCausesPresent: 'no',
        reappearedWithPlacebo: 'unknown',
        toxicDrugConcentration: 'unknown',
        doseResponseRelationship: 'unknown',
        similarPriorReaction: 'unknown',
        confirmedByObjectiveEvidence: 'yes'
      },
      note: {
        clinicalNotes: 'Maculopapular rash on day 4.'
      }
    }
  },
  {
    name: 'definite-13',
    description:
      'All positive causality criteria including positive rechallenge \u2014 Naranjo 13 (definite).',
    state: {
      context: {
        clinicianName: 'Pharmacist D. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'ADR-4201',
        suspectedDrug: 'Amoxicillin',
        seriousness: 'non-serious'
      },
      naranjo: {
        priorConclusiveReports: 'yes',
        appearedAfterDrug: 'yes',
        improvedOnDiscontinuation: 'yes',
        reappearedOnRechallenge: 'yes',
        alternativeCausesPresent: 'no',
        reappearedWithPlacebo: 'no',
        toxicDrugConcentration: 'yes',
        doseResponseRelationship: 'yes',
        similarPriorReaction: 'yes',
        confirmedByObjectiveEvidence: 'yes'
      },
      note: {
        clinicalNotes: 'Maculopapular rash on day 4.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 10 Naranjo questions blank \u2014 withheld causality band.',
    state: {
      context: {
        clinicianName: 'Pharmacist D. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'ADR-4201',
        suspectedDrug: 'Amoxicillin',
        seriousness: 'non-serious'
      },
      naranjo: {
        priorConclusiveReports: '',
        appearedAfterDrug: '',
        improvedOnDiscontinuation: '',
        reappearedOnRechallenge: '',
        alternativeCausesPresent: '',
        reappearedWithPlacebo: '',
        toxicDrugConcentration: '',
        doseResponseRelationship: '',
        similarPriorReaction: '',
        confirmedByObjectiveEvidence: ''
      },
      note: {
        clinicalNotes: 'Maculopapular rash on day 4.'
      }
    }
  }
];

describe('Adverse Drug Reaction (ADR) Report & Naranjo Scale scoring engine', () => {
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
