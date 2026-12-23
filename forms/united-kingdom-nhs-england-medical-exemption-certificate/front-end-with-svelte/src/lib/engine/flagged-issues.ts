import type { AdditionalFlag, Fp92aApplication } from './types';
import { listItems, missingItems } from './completeness';
import { conditionsWithStatus } from './condition-status';
import { ageInYears, conditionLabel, looksLikeNhsNumber, priorityOrder, todayIso } from './utils';

/**
 * Advice for the practitioner alongside the outcome. Flags never wait for the
 * rest of the form to be complete.
 */
export function detectAdditionalFlags(data: Fp92aApplication): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];

  if (!looksLikeNhsNumber(data.patientNhsNumber)) {
    flags.push({
      id: 'FLAG-MISSING-NHS-NUMBER',
      category: 'completeness',
      message:
        'NHS number is missing or not 10 digits: NHSBSA needs it to match the application to the patient.',
      priority: 'high'
    });
  }

  if (data.signaturePresent !== 'yes') {
    flags.push({
      id: 'FLAG-MISSING-SIGNATURE',
      category: 'completeness',
      message: 'Practitioner signature is not confirmed: the FP92A must be signed in ink.',
      priority: 'high'
    });
  }

  if (
    data.conditions.includes('diabetes-mellitus-not-diet-only') &&
    data.diabetesTreatmentMode === 'diet-only'
  ) {
    flags.push({
      id: 'FLAG-DIET-ONLY-DIABETES',
      category: 'education',
      message:
        'Diabetes treated by diet alone does not qualify. Consider the NHS Low Income Scheme (HC1).',
      priority: 'high'
    });
  }

  if (
    data.conditions.includes('continuing-physical-disability') &&
    data.disabilityPermanent === 'no'
  ) {
    flags.push({
      id: 'FLAG-TEMPORARY-DISABILITY',
      category: 'education',
      message: 'A temporary disability, such as a broken leg, does not qualify.',
      priority: 'high'
    });
  }

  if (
    data.pregnancyStatus === 'pregnant' ||
    data.pregnancyStatus === 'post-partum-within-12-months'
  ) {
    flags.push({
      id: 'FLAG-PREGNANCY-FW8',
      category: 'pregnancy',
      message:
        'Patient is pregnant or gave birth in the last 12 months: apply for the FW8 maternity exemption instead.',
      priority: 'high'
    });
  }

  const age = ageInYears(data.patientBirthDate);
  if (age !== null) {
    if (age >= 60) {
      flags.push({
        id: 'FLAG-AGE-EXEMPTION-60-PLUS',
        category: 'age-exemption',
        message: 'Patient is aged 60 or over: prescriptions are already free on age grounds.',
        priority: 'medium'
      });
    } else if (age < 16) {
      flags.push({
        id: 'FLAG-AGE-EXEMPTION-UNDER-16',
        category: 'age-exemption',
        message: 'Patient is aged under 16: prescriptions are already free on age grounds.',
        priority: 'medium'
      });
    } else if (age <= 18 && data.fullTimeEducation === 'yes') {
      flags.push({
        id: 'FLAG-AGE-EXEMPTION-16-18-EDUCATION',
        category: 'age-exemption',
        message:
          'Patient is aged 16 to 18 in full-time education: prescriptions are already free on age grounds.',
        priority: 'medium'
      });
    }
  }

  if (data.previousCertificateExpiry > todayIso()) {
    flags.push({
      id: 'FLAG-ACTIVE-CERTIFICATE-EXISTS',
      category: 'workflow',
      message: 'A medical exemption certificate is on file and has not expired yet.',
      priority: 'medium'
    });
  }

  const needsDetail = conditionsWithStatus(data, 'needs-detail');
  if (needsDetail.length > 0) {
    flags.push({
      id: 'FLAG-CONDITION-DETAIL',
      category: 'data-quality',
      message: `Complete the detail for: ${listItems(needsDetail.map(conditionLabel))}.`,
      priority: 'medium'
    });
  }

  const missing = missingItems(data);
  if (missing.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE',
      category: 'completeness',
      message: `Application is incomplete: ${listItems(missing)}.`,
      priority: 'medium'
    });
  }

  return flags.sort((a, b) => priorityOrder(a.priority) - priorityOrder(b.priority));
}
