import type { CtScanRequest } from './types';

/** A blank CT scan request with all fields at their unanswered defaults. */
export function createDefaultRequest(): CtScanRequest {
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
      nhsNumber: '',
      weightKg: null,
      interpreterRequired: false
    },
    request: {
      bodyRegion: '',
      primaryIndication: '',
      clinicalQuestion: ''
    },
    context: {
      relevantHistory: '',
      relevantPreviousImaging: ''
    },
    contrast: {
      contrastRequired: '',
      egfr: null,
      iodineContrastAllergy: false,
      previousContrastReaction: '',
      metformin: false,
      diabetes: false,
      renalImpairment: false,
      screenComplete: false
    },
    radiation: {
      pregnancyStatus: '',
      irMeRJustification: ''
    },
    triage: {
      urgency: '',
      setting: '',
      requestedByDate: '',
      notes: ''
    }
  };
}
