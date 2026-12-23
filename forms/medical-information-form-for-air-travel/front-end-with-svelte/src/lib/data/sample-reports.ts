import type { FitnessBand, MedifAssessment } from '#lib/engine/types.js';
import { evaluateFitness } from '#lib/engine/composite-grader.js';
import { createDefaultAssessment } from '#lib/stores/assessment.svelte.js';

/** A sample MEDIF: an identifier and the full data the engine grades. */
export interface SampleAssessment {
  id: string;
  passengerName: string;
  airline: string;
  flight: string;
  outboundDate: string;
  data: MedifAssessment;
}

/** A row in the medical-desk dashboard, derived by running the shared engine. */
export interface DashboardRow {
  id: string;
  passengerName: string;
  airline: string;
  flight: string;
  outboundDate: string;
  band: FitnessBand | '';
  flagCount: number;
  highFlagCount: number;
  oxygenFlag: boolean;
  pregnancyFlag: boolean;
}

/** Every question that can change the band, answered with nothing to declare. */
const ROUTINE_ANSWERS = {
  reasonEquipment: 'no',
  reasonRecentAcuteEvent: 'no',
  reasonUnstableCondition: 'no',
  reasonCommunicableDisease: 'no',
  reasonPregnancy: 'no',
  reasonMobilityEscort: 'no',
  reasonPsychiatric: 'no',
  unstableAngina: 'no',
  nyhaClass: 'I',
  restingSpo2Percent: 98,
  asthmaSeverity: 'none',
  copdSeverity: 'none',
  cabinGasRisk: 'none',
  recentFractureCast: 'no',
  scubaDivingWithin24h: 'no',
  isPregnant: 'no',
  communicableDiseaseStatus: 'none',
  isolationRequired: 'no',
  requiresSupplementalOxygen: 'no',
  requiresPoc: 'no',
  requiresStretcher: 'no',
  requiresIncubator: 'no',
  requiresIvPump: 'no',
  requiresMedicalEscort: 'no',
  dangerousGoodsBatteryDeclaration: 'no',
  physicianDeclaration: 'fit'
} satisfies Partial<MedifAssessment>;

/** Fit: stable, routine wheelchair assistance only. */
function fitCase(): MedifAssessment {
  return {
    ...createDefaultAssessment(),
    ...ROUTINE_ANSWERS,
    submitterName: 'Alice Smith',
    submitterRole: 'passenger',
    airlineBookingReference: 'BA-7K2Q9X',
    passengerName: 'Alice Smith',

    passengerDateOfBirth: '1965-04-12',
    passengerSex: 'female',
    passengerNationality: 'British',
    airlineIataCode: 'BA',
    airlineName: 'British Airways',
    outboundFlightNumber: 'BA117',
    outboundDate: '2026-07-04',
    outboundOriginIata: 'LHR',
    outboundDestinationIata: 'JFK',
    cabinClass: 'economy',
    sectorDurationMinutes: 420,
    physicianName: 'Dr R Okafor',
    physicianSpecialty: 'General practice',
    physicianRegistrationNumber: '7654321',
    physicianSignatureDate: '2026-06-28',
    primaryDiagnosis: 'Stable osteoarthritis',
    diagnosisDate: '2024-01-10',
    wheelchairType: 'WCHR',
    requiresMedicalEscort: 'no',
    reasonMobilityEscort: 'yes'
  };
}

/** Fit with conditions: supplemental oxygen at a moderate flow rate. */
function fitWithConditionsCase(): MedifAssessment {
  return {
    ...createDefaultAssessment(),
    ...ROUTINE_ANSWERS,
    submitterName: 'Bob Jones',
    submitterRole: 'agent',
    submitterOrganisation: 'AccessAir Travel',
    airlineBookingReference: 'EK-44LMN2',
    passengerName: 'Bob Jones',

    passengerDateOfBirth: '1952-09-30',
    passengerSex: 'male',
    passengerNationality: 'British',
    airlineIataCode: 'EK',
    airlineName: 'Emirates',
    outboundFlightNumber: 'EK002',
    outboundDate: '2026-07-05',
    outboundOriginIata: 'LGW',
    outboundDestinationIata: 'DXB',
    cabinClass: 'business',
    sectorDurationMinutes: 420,
    physicianName: 'Dr H Mensah',
    physicianSpecialty: 'Respiratory medicine',
    physicianRegistrationNumber: '6543210',
    physicianSignatureDate: '2026-06-29',
    primaryDiagnosis: 'COPD, moderate',
    diagnosisDate: '2022-05-03',
    restingSpo2Percent: 92,
    copdSeverity: 'moderate',
    hypoxicChallengeResult: 'borderline',
    requiresSupplementalOxygen: 'yes',
    oxygenFlowRateLpm: 2,
    oxygenDuration: 'continuous',
    requiresPoc: 'yes',
    pocMakeModel: 'Inogen One G5',
    pocBatteryHours: 9,
    reasonEquipment: 'yes',
    dangerousGoodsBatteryDeclaration: 'yes'
  };
}

/** Requires review: late-term singleton pregnancy and high-flow oxygen. */
function requiresReviewCase(): MedifAssessment {
  return {
    ...createDefaultAssessment(),
    ...ROUTINE_ANSWERS,
    submitterName: 'Carol Lee',
    submitterRole: 'clinician',
    airlineBookingReference: 'QR-9XQ7TT',
    passengerName: 'Carol Lee',

    passengerDateOfBirth: '1994-02-18',
    passengerSex: 'female',
    passengerNationality: 'Irish',
    airlineIataCode: 'QR',
    airlineName: 'Qatar Airways',
    outboundFlightNumber: 'QR010',
    outboundDate: '2026-07-06',
    outboundOriginIata: 'DUB',
    outboundDestinationIata: 'DOH',
    cabinClass: 'economy',
    sectorDurationMinutes: 430,
    physicianName: 'Dr P Sharma',
    physicianSpecialty: 'Obstetrics',
    physicianRegistrationNumber: '5432109',
    physicianSignatureDate: '2026-06-30',
    primaryDiagnosis: 'Uncomplicated singleton pregnancy',
    diagnosisDate: '2025-12-01',
    isPregnant: 'yes',
    gestationWeeks: 31,
    pregnancyType: 'singleton',
    expectedDeliveryDate: '2026-09-10',
    reasonPregnancy: 'yes'
  };
}

/** Unfit to fly: recent MI and active infectious communicable disease. */
function unfitCase(): MedifAssessment {
  return {
    ...createDefaultAssessment(),
    ...ROUTINE_ANSWERS,
    submitterName: 'David Brown',
    submitterRole: 'family-member',
    airlineBookingReference: 'LO-22ABCD',
    passengerName: 'David Brown',

    passengerDateOfBirth: '1948-11-03',
    passengerSex: 'male',
    passengerNationality: 'Polish',
    airlineIataCode: 'LO',
    airlineName: 'LOT Polish Airlines',
    outboundFlightNumber: 'LO281',
    outboundDate: '2026-07-08',
    outboundOriginIata: 'WAW',
    outboundDestinationIata: 'ORD',
    cabinClass: 'economy',
    sectorDurationMinutes: 600,
    physicianName: 'Dr K Nowak',
    physicianSpecialty: 'Cardiology',
    physicianRegistrationNumber: 'PL-99221',
    physicianSignatureDate: '2026-07-02',
    primaryDiagnosis: 'Acute myocardial infarction',
    diagnosisDate: '2026-06-19',
    lastAdmissionDate: '2026-06-19',
    recentMiDate: '2026-06-19',
    nyhaClass: 'IV',
    unstableAngina: 'yes',
    restingSpo2Percent: 84,
    communicableDiseaseStatus: 'infectious',
    isolationRequired: 'yes',
    lastSymptomDate: '2026-06-22',
    haemoglobinGPerL: 70,
    reasonRecentAcuteEvent: 'yes',
    reasonCommunicableDisease: 'yes',
    reasonUnstableCondition: 'yes'
  };
}

/** The sample MEDIFs, keyed by stable id (used to seed the wizard). */
export const sampleAssessments: SampleAssessment[] = [
  {
    id: 'MD-2026-0001',
    passengerName: 'Smith, Alice',
    airline: 'British Airways',
    flight: 'BA117',
    outboundDate: '2026-07-04',
    data: fitCase()
  },
  {
    id: 'MD-2026-0002',
    passengerName: 'Jones, Bob',
    airline: 'Emirates',
    flight: 'EK002',
    outboundDate: '2026-07-05',
    data: fitWithConditionsCase()
  },
  {
    id: 'MD-2026-0003',
    passengerName: 'Lee, Carol',
    airline: 'Qatar Airways',
    flight: 'QR010',
    outboundDate: '2026-07-06',
    data: requiresReviewCase()
  },
  {
    id: 'MD-2026-0004',
    passengerName: 'Brown, David',
    airline: 'LOT Polish Airlines',
    flight: 'LO281',
    outboundDate: '2026-07-08',
    data: unfitCase()
  }
];

/** Dashboard rows derived by running the shared engine over each sample. */
export const sampleAssessmentRows: DashboardRow[] = sampleAssessments.map((s) => {
  const g = evaluateFitness(s.data);
  return {
    id: s.id,
    passengerName: s.passengerName,
    airline: s.airline,
    flight: s.flight,
    outboundDate: s.outboundDate,
    band: g.band,
    flagCount: g.safetyFlags.length,
    highFlagCount: g.safetyFlags.filter((f) => f.priority === 'high').length,
    oxygenFlag: s.data.requiresSupplementalOxygen === 'yes',
    pregnancyFlag: s.data.isPregnant === 'yes'
  };
});
