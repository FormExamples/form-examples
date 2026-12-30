import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ADR-2026-0001',
    patientIdentifier: 'ADR-4201',
    patientName: 'Paul White',
    assessedDate: '2026-08-22',
    score: -4,
    riskBand: 'doubtful-adr',
    flagCount: 0
  },
  {
    id: 'ADR-2026-0002',
    patientIdentifier: 'ADR-4202',
    patientName: 'Linda Ross',
    assessedDate: '2026-08-22',
    score: 7,
    riskBand: 'probable-adr',
    flagCount: 1
  },
  {
    id: 'ADR-2026-0003',
    patientIdentifier: 'ADR-4203',
    patientName: 'James Reed',
    assessedDate: '2026-08-22',
    score: 13,
    riskBand: 'definite-adr',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ADR-2026-0001',
    data: {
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
    id: 'ADR-2026-0002',
    data: {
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
    id: 'ADR-2026-0003',
    data: {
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
  }
];
