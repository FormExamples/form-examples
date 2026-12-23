import type { AppropriatenessBand, FiredRule, ReferralReason, RequestedService } from './types.js';

/** The service each reason belongs to, and services that can also see it. */
const REASON_SERVICE_MAP: Record<
  Exclude<ReferralReason, '' | 'other'>,
  { ideal: RequestedService[]; plausible: RequestedService[] }
> = {
  'chest-pain': {
    ideal: ['rapid-access-chest-pain'],
    plausible: ['general-cardiology', 'pre-operative-cardiac']
  },
  breathlessness: { ideal: ['heart-failure'], plausible: ['general-cardiology', 'valve-clinic'] },
  palpitations: { ideal: ['arrhythmia-ep'], plausible: ['general-cardiology'] },
  syncope: { ideal: ['general-cardiology', 'arrhythmia-ep'], plausible: ['heart-failure'] },
  'heart-failure-symptoms': { ideal: ['heart-failure'], plausible: ['general-cardiology'] },
  'murmur-or-valve': { ideal: ['valve-clinic'], plausible: ['general-cardiology'] },
  'abnormal-ecg': { ideal: ['general-cardiology'], plausible: ['arrhythmia-ep'] },
  hypertension: { ideal: ['general-cardiology'], plausible: [] },
  arrhythmia: { ideal: ['arrhythmia-ep'], plausible: ['general-cardiology'] },
  'pre-operative-assessment': {
    ideal: ['pre-operative-cardiac'],
    plausible: ['general-cardiology']
  }
};

/** Axis A: does the requested service suit the reason? '' until both are chosen. */
export function gradeAppropriateness(
  reason: ReferralReason,
  service: RequestedService
): { band: AppropriatenessBand; firedRules: FiredRule[] } {
  const fire = (ruleId: string, category: string, description: string): FiredRule[] => [
    { ruleId, axis: 'appropriateness', category, description }
  ];
  if (reason === '' || service === '') {
    return {
      band: '',
      firedRules: fire(
        'R-APPROP-UNSPECIFIED',
        reason || 'unspecified',
        'Referral reason or requested service not yet chosen; appropriateness not graded.'
      )
    };
  }
  if (reason === 'other') {
    return {
      band: 'may-be-appropriate',
      firedRules: fire(
        'R-APPROP-OTHER',
        'other',
        'Referral reason recorded as "other"; appropriateness requires clinician vetting.'
      )
    };
  }
  const key = reason.toUpperCase();
  const map = REASON_SERVICE_MAP[reason];
  if (map.ideal.includes(service)) {
    return {
      band: 'usually-appropriate',
      firedRules: fire(
        `R-APPROP-${key}-IDEAL`,
        reason,
        `Requested ${service} is the recommended service for "${reason}".`
      )
    };
  }
  if (map.plausible.includes(service)) {
    return {
      band: 'may-be-appropriate',
      firedRules: fire(
        `R-APPROP-${key}-PLAUSIBLE`,
        reason,
        `Requested ${service} may be appropriate for "${reason}" but is not the first-line service.`
      )
    };
  }
  // The reason and service map says nothing about these two, so a person decides.
  if (service === 'other' || service === 'inherited-cardiac-conditions') {
    return {
      band: 'may-be-appropriate',
      firedRules: fire(
        'R-APPROP-SERVICE-UNMAPPED',
        reason,
        `Requested ${service} is not in the reason and service map; requires clinician vetting.`
      )
    };
  }
  return {
    band: 'usually-not-appropriate',
    firedRules: fire(
      `R-APPROP-${key}-MISMATCH`,
      reason,
      `Requested ${service} is not usually appropriate for "${reason}"; query or redirect the referrer.`
    )
  };
}
