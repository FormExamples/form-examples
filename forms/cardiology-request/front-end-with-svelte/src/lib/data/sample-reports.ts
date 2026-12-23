import type { CardiologyRequest, ReferralRow, RequestStatus } from '#lib/engine/types.js';
import { calculateGrade } from '#lib/engine/grader.js';
import { createDefaultRequest } from '#lib/engine/factory.js';

/** A sample referral: an identifier and the full request the engine grades. */
export interface SampleReferral {
  id: string;
  patientName: string;
  referralDate: string;
  status: RequestStatus;
  request: CardiologyRequest;
}

/**
 * A routine, appropriate referral: stable atypical chest pain, ECG done, normal
 * troponin, complete request. Grades to accept / routine.
 */
function routineReferral(): CardiologyRequest {
  const d = createDefaultRequest();
  Object.assign(d.clinician, {
    clinicianName: 'Dr Sarah Owen',
    clinicianRole: 'GP',
    registrationBody: 'GMC',
    registrationNumber: '7012345',
    requesterContact: 'sarah.owen@nhs.net · 01865 000000',
    referralDate: '2026-06-10',
    siteName: 'Headington Medical Practice'
  });
  Object.assign(d.patient, {
    nhsNumber: '485 777 3456',
    givenName: 'Margaret',
    familyName: 'Hughes',
    dateOfBirth: '1958-03-14'
  });
  Object.assign(d.request, {
    setting: 'community',
    requestedService: 'rapid-access-chest-pain',
    referralReason: 'chest-pain',
    clinicalQuestion: 'Is this stable angina? Please risk-stratify and advise on investigation.',
    relevantHistory: 'Intermittent exertional chest tightness over 3 months, relieved by rest.'
  });
  Object.assign(d.symptoms, { symptomChestPain: true, chestPainCharacter: 'atypical' });
  Object.assign(d.redFlags, {
    ecgDone: true,
    ecgFindings: 'Sinus rhythm, no acute ST changes.',
    troponinStatus: 'normal',
    bnpStatus: 'not-done'
  });
  Object.assign(d.history, {
    hypertension: true,
    currentMedications: 'Amlodipine 5 mg OD, atorvastatin 20 mg ON.'
  });
  Object.assign(d.triage, { urgency: 'routine' });
  return d;
}

/**
 * An urgent referral: new-onset heart failure with elevated BNP and NYHA III
 * breathlessness. Red flag drives safety + auto-escalates triage to urgent.
 */
function urgentHeartFailureReferral(): CardiologyRequest {
  const d = createDefaultRequest();
  Object.assign(d.clinician, {
    clinicianName: 'Dr James Carter',
    clinicianRole: 'GP',
    registrationBody: 'GMC',
    registrationNumber: '7099887',
    requesterContact: 'james.carter@nhs.net · 0121 000000',
    referralDate: '2026-06-12',
    siteName: 'Selly Oak Surgery'
  });
  Object.assign(d.patient, {
    nhsNumber: '402 118 9921',
    givenName: 'Derek',
    familyName: 'Mensah',
    dateOfBirth: '1949-11-02'
  });
  Object.assign(d.request, {
    setting: 'community',
    requestedService: 'heart-failure',
    referralReason: 'heart-failure-symptoms',
    clinicalQuestion:
      'New breathlessness and oedema with raised BNP — please assess for heart failure and arrange echo.',
    relevantHistory: 'Two-week history of orthopnoea, ankle oedema, and reduced exercise tolerance.'
  });
  Object.assign(d.symptoms, { symptomBreathlessness: true, nyhaClass: 'iii', symptomOedema: true });
  Object.assign(d.redFlags, {
    newOnsetHeartFailure: true,
    ecgDone: true,
    ecgFindings: 'Sinus tachycardia, left bundle branch block.',
    troponinStatus: 'normal',
    bnpStatus: 'elevated'
  });
  Object.assign(d.history, {
    hypertension: true,
    diabetes: true,
    currentMedications: 'Metformin, ramipril, furosemide started this week.'
  });
  Object.assign(d.triage, { urgency: 'urgent' });
  return d;
}

/**
 * An emergency referral: suspected acute coronary syndrome with elevated
 * troponin. Auto-escalates triage to emergency.
 */
function emergencyAcsReferral(): CardiologyRequest {
  const d = createDefaultRequest();
  Object.assign(d.clinician, {
    clinicianName: 'Dr Priya Nair',
    clinicianRole: 'Emergency medicine registrar',
    registrationBody: 'GMC',
    registrationNumber: '7456120',
    supervisingConsultant: 'Dr H Patel',
    requesterContact: 'ED bleep 1234',
    referralDate: '2026-06-13',
    siteName: 'City General ED'
  });
  Object.assign(d.patient, {
    nhsNumber: '309 552 0148',
    givenName: 'Anthony',
    familyName: 'Brooks',
    dateOfBirth: '1965-07-21'
  });
  Object.assign(d.request, {
    setting: 'emergency',
    requestedService: 'general-cardiology',
    referralReason: 'chest-pain',
    clinicalQuestion:
      'Central crushing chest pain with dynamic ECG and rising troponin — please review urgently.',
    relevantHistory:
      'One hour of central crushing chest pain radiating to the left arm, diaphoretic.'
  });
  Object.assign(d.symptoms, { symptomChestPain: true, chestPainCharacter: 'typical-angina' });
  Object.assign(d.redFlags, {
    suspectedAcs: true,
    ecgDone: true,
    ecgFindings: 'ST depression in the lateral leads.',
    troponinStatus: 'elevated',
    bnpStatus: 'not-done'
  });
  Object.assign(d.history, {
    knownCoronaryArteryDisease: true,
    previousMi: true,
    hypertension: true,
    currentMedications: 'Aspirin, bisoprolol, atorvastatin.'
  });
  Object.assign(d.triage, { urgency: 'emergency' });
  return d;
}

/** The sample referrals used by the dashboard. */
export const sampleReferrals: SampleReferral[] = [
  {
    id: 'CR-2026-0001',
    patientName: 'Margaret Hughes',
    referralDate: '2026-06-10',
    status: 'submitted',
    request: routineReferral()
  },
  {
    id: 'CR-2026-0002',
    patientName: 'Derek Mensah',
    referralDate: '2026-06-12',
    status: 'submitted',
    request: urgentHeartFailureReferral()
  },
  {
    id: 'CR-2026-0003',
    patientName: 'Anthony Brooks',
    referralDate: '2026-06-13',
    status: 'submitted',
    request: emergencyAcsReferral()
  }
];

/** Grades each sample referral with the live engine for the dashboard table. */
export const sampleReferralRows: ReferralRow[] = sampleReferrals.map((s) => {
  const g = calculateGrade(s.request);
  return {
    id: s.id,
    patientName: s.patientName,
    requestedService: s.request.request.requestedService,
    referralReason: s.request.request.referralReason,
    status: s.status,
    referralDate: s.referralDate,
    appropriatenessBand: g.appropriatenessBand,
    safetyBand: g.safetyBand,
    completenessPercent: g.completenessPercent,
    triageTier: g.triageTier,
    recommendation: g.recommendation,
    flagCount: g.flags.length
  };
});
