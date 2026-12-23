import type { Certificate, FiredRule, ValidationReport } from './types';

/** Required parts of the certificate that no other rule already asks for. */
const REQUIRED_ITEMS: { key: keyof Certificate; label: string }[] = [
  { key: 'centreName', label: 'centre name' },
  { key: 'clinicianName', label: 'supervising clinician name' },
  { key: 'patientFamilyName', label: 'surname' },
  { key: 'patientGivenName', label: 'given names' },
  { key: 'patientBirthDate', label: 'date of birth' },
  { key: 'patientSex', label: 'sex' },
  { key: 'patientNationalityAlpha3', label: 'nationality' },
  { key: 'patientSignature', label: 'vaccinee signature' },
  { key: 'entryDisease', label: 'disease' },
  { key: 'entryVaccineName', label: 'vaccine name' },
  { key: 'entryVaccinationDate', label: 'date of vaccination' },
  { key: 'entryValidityStartsOn', label: 'validity start date' }
];

/** Rules that only say something is missing, not that something is wrong. */
const OMISSION_CODES = ['VAL005', 'VAL006', 'VAL007', 'VAL013', 'VAL014'];

/** Add calendar days to an ISO date, in UTC so no time zone can move it. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Completed months between two ISO dates: a month counts once its day is reached. */
export function monthsBetween(start: string, end: string): number {
  const a = new Date(`${start}T00:00:00Z`);
  const b = new Date(`${end}T00:00:00Z`);
  const months =
    (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
  return b.getUTCDate() < a.getUTCDate() ? months - 1 : months;
}

function isBlank(value: unknown): boolean {
  return value === null || value === undefined || String(value).trim() === '';
}

/** Labels of the required parts that are still blank, in form order. */
export function missingItems(data: Certificate): string[] {
  return REQUIRED_ITEMS.filter((item) => isBlank(data[item.key])).map((item) => item.label);
}

/** The first eight names, then a count of the rest, so a blank form stays readable. */
function listItems(items: string[]): string {
  const shown = items.slice(0, 8).join(', ');
  return items.length > 8 ? `${shown} and ${items.length - 8} more` : shown;
}

/**
 * Check one certificate against the rules in spec/index.md section 3, in code
 * order. It is valid only when no rule of severity 'error' fires.
 */
export function validateCertificate(data: Certificate): ValidationReport {
  const fired: FiredRule[] = [];
  const add = (code: string, severity: FiredRule['severity'], message: string) =>
    fired.push({ code, severity, message });

  const today = new Date().toISOString().slice(0, 10);
  const isYellowFever = data.entryDisease === 'yellow-fever';
  const vaccinated = data.entryVaccinationDate;
  const startsOn = data.entryValidityStartsOn;
  const endsOn = data.entryValidityEndsOn;
  const isLifetime = data.entryValidityIsLifetime === 'yes';

  if (vaccinated && vaccinated > today) {
    add('VAL001', 'error', 'Vaccination date is in the future.');
  }

  if (vaccinated && startsOn && startsOn < vaccinated) {
    add('VAL002', 'error', 'Validity start is before vaccination date.');
  }

  if (isYellowFever && vaccinated && startsOn && startsOn !== addDays(vaccinated, 10)) {
    add('VAL003', 'error', 'Yellow-fever validity start must be vaccination date + 10 days.');
  }

  // An end date on a yellow-fever certificate has no effect since 11 July 2016.
  if (isYellowFever && !isLifetime) {
    add(
      'VAL004',
      'warning',
      'Yellow-fever validity is for the life of the person vaccinated (IHR Annex 7); it is not marked as lifetime.'
    );
  }

  if (isBlank(data.entryManufacturer) || isBlank(data.entryBatchNumber)) {
    add('VAL005', 'error', 'Manufacturer and batch number are required.');
  }

  // The signature and the professional status are separate parts of the entry:
  // one never stands in for the other, nor does the centre's stamp.
  if (isBlank(data.entryClinicianSignature) || isBlank(data.entryClinicianProfessionalStatus)) {
    const missing = [
      ...(isBlank(data.entryClinicianSignature) ? ['handwritten signature'] : []),
      ...(isBlank(data.entryClinicianProfessionalStatus) ? ['professional status'] : [])
    ].join(' and ');
    add(
      'VAL006',
      'error',
      `Supervising clinician ${missing} required; a stamp is not accepted in place of the signature.`
    );
  }

  if (data.entryCentreStampApplied !== 'yes') {
    add('VAL007', 'error', 'Official centre stamp is required.');
  }

  if (isYellowFever && data.patientBirthDate && vaccinated) {
    const ageMonths = monthsBetween(data.patientBirthDate, vaccinated);
    if (ageMonths < 9) {
      add(
        'VAL008',
        'warning',
        'Vaccinee was younger than 9 months; yellow-fever vaccination needs clinician confirmation and is contraindicated under 6 months.'
      );
    }
    if (ageMonths >= 60 * 12) {
      add(
        'VAL009',
        'warning',
        'Vaccinee was aged 60 years or over; yellow-fever vaccination needs clinician confirmation.'
      );
    }
  }

  if (data.declaredPregnancy === 'yes' || data.declaredBreastfeeding === 'yes') {
    add(
      'VAL010',
      'warning',
      'Vaccinee declared pregnancy or breastfeeding; yellow-fever vaccination needs clinician confirmation.'
    );
  }

  if (data.declaredImmunosuppression === 'yes') {
    add(
      'VAL011',
      'warning',
      'Vaccinee declared immunosuppression; yellow-fever vaccination is contraindicated.'
    );
  }

  // Lifetime validity is a yellow-fever rule: any other entry needs an end date.
  if (data.entryDisease && !isYellowFever && (isBlank(endsOn) || isLifetime)) {
    add(
      'VAL013',
      'error',
      'Validity end date is required; lifetime validity applies only to yellow fever.'
    );
  }

  const missing = missingItems(data);
  if (missing.length > 0) {
    add('VAL014', 'error', `Certificate is incomplete: ${listItems(missing)}.`);
  }

  if (data.entryDisease && !isYellowFever && endsOn && startsOn && endsOn < startsOn) {
    add('VAL015', 'error', 'Validity end is before validity start.');
  }

  if (data.medicalWaiver === 'yes' && isBlank(data.medicalWaiverReason)) {
    add('VAL016', 'error', 'A medical waiver needs a written reason.');
  }

  if (isYellowFever) {
    const unasked = [
      ...(data.patientSex !== 'male' && !data.declaredPregnancy ? ['pregnancy'] : []),
      ...(data.patientSex !== 'male' && !data.declaredBreastfeeding ? ['breastfeeding'] : []),
      ...(!data.declaredImmunosuppression ? ['immunosuppression'] : [])
    ];
    if (unasked.length > 0) {
      add(
        'VAL017',
        'warning',
        `Yellow-fever contraindications not yet asked about: ${unasked.join(', ')}.`
      );
    }
  }

  const errors = fired.filter((r) => r.severity === 'error');
  return {
    overallValid: errors.length === 0,
    validityStatus:
      errors.length === 0
        ? 'valid'
        : errors.every((r) => OMISSION_CODES.includes(r.code))
          ? 'incomplete'
          : 'invalid',
    validFrom: startsOn,
    validUntil: isYellowFever ? 'lifetime' : isLifetime ? '' : endsOn,
    missingItems: missing,
    firedRules: fired
  };
}
