import type { MedifAssessment } from './types.js';

interface ScoredItem {
  label: string;
  unanswered: (d: MedifAssessment) => boolean;
}

const choice = (key: keyof MedifAssessment, label: string): ScoredItem => ({
  label,
  unanswered: (d) => d[key] === ''
});

const EVENT_DATES: (keyof MedifAssessment)[] = [
  'recentMiDate',
  'recentStentDate',
  'recentPneumothoraxDate',
  'recentPulmonaryEmbolismDate',
  'lastSurgeryDate',
  'recentDvtDate',
  'recentStrokeDate'
];

/**
 * Every question that can change the fitness band. A blank event date means "no
 * such event" only when the "recent acute event" question is answered.
 */
export const SCORED_ITEMS: ScoredItem[] = [
  choice('reasonEquipment', 'reason: in-flight equipment'),
  choice('reasonRecentAcuteEvent', 'reason: recent acute event'),
  choice('reasonUnstableCondition', 'reason: unstable condition'),
  choice('reasonCommunicableDisease', 'reason: communicable disease'),
  choice('reasonPregnancy', 'reason: pregnancy'),
  choice('reasonPsychiatric', 'reason: psychiatric'),
  {
    label: 'date of the recent acute event',
    unanswered: (d) => d.reasonRecentAcuteEvent === 'yes' && EVENT_DATES.every((k) => !d[k])
  },
  {
    label: 'outbound flight date',
    unanswered: (d) => !d.outboundDate
  },
  choice('unstableAngina', 'unstable angina'),
  choice('nyhaClass', 'NYHA class'),
  {
    label: 'exercise tolerance',
    unanswered: (d) => d.nyhaClass === 'III' && d.exerciseToleranceMetres === null
  },
  { label: 'resting SpO2', unanswered: (d) => d.restingSpo2Percent === null },
  choice('asthmaSeverity', 'asthma severity'),
  choice('copdSeverity', 'COPD severity'),
  {
    label: 'site of last surgery',
    unanswered: (d) => !!d.lastSurgeryDate && d.lastSurgerySite.trim() === ''
  },
  choice('cabinGasRisk', 'trapped gas'),
  choice('recentFractureCast', 'recent fracture cast'),
  {
    label: 'date the cast was fitted',
    unanswered: (d) => d.recentFractureCast === 'yes' && !d.lastSurgeryDate
  },
  choice('scubaDivingWithin24h', 'scuba diving within 24 hours'),
  {
    label: 'currently pregnant',
    unanswered: (d) => d.isPregnant === '' && d.passengerSex !== 'male'
  },
  {
    label: 'gestation',
    unanswered: (d) => d.isPregnant === 'yes' && d.gestationWeeks === null
  },
  {
    label: 'singleton or multiple pregnancy',
    unanswered: (d) => d.isPregnant === 'yes' && d.pregnancyType === ''
  },
  choice('communicableDiseaseStatus', 'communicable disease status'),
  choice('isolationRequired', 'isolation required'),
  {
    label: 'haemoglobin',
    unanswered: (d) => d.reasonUnstableCondition === 'yes' && d.haemoglobinGPerL === null
  },
  choice('requiresSupplementalOxygen', 'supplemental oxygen'),
  {
    label: 'oxygen flow rate',
    unanswered: (d) => d.requiresSupplementalOxygen === 'yes' && d.oxygenFlowRateLpm === null
  },
  choice('requiresPoc', 'portable oxygen concentrator'),
  {
    label: 'concentrator battery hours',
    unanswered: (d) => d.requiresPoc === 'yes' && d.pocBatteryHours === null
  },
  {
    label: 'sector duration',
    unanswered: (d) => d.requiresPoc === 'yes' && d.sectorDurationMinutes === null
  },
  choice('requiresStretcher', 'stretcher'),
  choice('requiresIncubator', 'incubator'),
  choice('requiresIvPump', 'IV pump'),
  choice('requiresMedicalEscort', 'medical escort'),
  choice('dangerousGoodsBatteryDeclaration', 'battery declaration'),
  choice('physicianDeclaration', 'physician declaration'),
  { label: 'physician signature date', unanswered: (d) => !d.physicianSignatureDate }
];

export function unansweredItems(d: MedifAssessment): string[] {
  return SCORED_ITEMS.filter((item) => item.unanswered(d)).map((item) => item.label);
}

/** The first eight names, then a count, so the text fits the stored description. */
export function listItems(items: string[]): string {
  const shown = items.slice(0, 8).join(', ');
  return items.length > 8 ? `${shown} and ${items.length - 8} more` : shown;
}
