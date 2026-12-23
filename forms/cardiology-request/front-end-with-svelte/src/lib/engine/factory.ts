import type { CardiologyRequest } from './types.js';

/** A blank cardiology request with all fields at their unanswered defaults. */
export function createDefaultRequest(): CardiologyRequest {
  return {
    clinician: {
      clinicianName: '',
      clinicianRole: '',
      registrationBody: '',
      registrationNumber: '',
      requesterContact: '',
      supervisingConsultant: '',
      siteName: '',
      referralDate: ''
    },
    patient: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      nhsNumber: ''
    },
    request: {
      requestedService: '',
      referralReason: '',
      clinicalQuestion: '',
      relevantHistory: '',
      setting: ''
    },
    symptoms: {
      symptomChestPain: false,
      chestPainCharacter: '',
      symptomBreathlessness: false,
      nyhaClass: '',
      symptomPalpitations: false,
      symptomSyncope: false,
      symptomOedema: false
    },
    redFlags: {
      suspectedAcs: false,
      exertionalSyncope: false,
      newOnsetHeartFailure: false,
      ecgDone: false,
      ecgFindings: '',
      troponinStatus: '',
      bnpStatus: ''
    },
    history: {
      knownCoronaryArteryDisease: false,
      previousMi: false,
      heartFailure: false,
      valveDisease: false,
      arrhythmia: false,
      hypertension: false,
      diabetes: false,
      currentMedications: ''
    },
    triage: {
      urgency: '',
      requestedByDate: '',
      notes: ''
    }
  };
}
