import type {
  FitnessBand,
  FlagCategory,
  FlagPriority,
  MedifAssessment,
  RuleCategory
} from './types.js';
import { addDaysIso, daysBetween, todayIso } from './utils.js';

// The fitness-band rules, in the order of doc/fitness-band-rules.md, which is the
// authority for every threshold here. Change that table first.

/** Values several rules share. Every interval ends on the outbound flight date. */
export interface RuleContext {
  mi: number | null;
  stent: number | null;
  pneumothorax: number | null;
  pulmonaryEmbolism: number | null;
  surgery: number | null;
  dvt: number | null;
  stroke: number | null;
  symptoms: number | null;
  singletonWeeks: number | null;
  multipleWeeks: number | null;
  validUntil: string;
}

export interface FitnessRule {
  id: string;
  category: RuleCategory;
  band: FitnessBand;
  priority: FlagPriority;
  flagCategory: FlagCategory;
  action: string;
  fires: (d: MedifAssessment, c: RuleContext) => boolean;
  describe: (d: MedifAssessment, c: RuleContext) => string;
}

const ABDOMEN =
  /abdom|laparo|bowel|colon|colect|append|stomach|gastr|hepat|liver|splen|spleen|hernia|pancrea|gall ?bladder|cholecyst/i;
const THORAX = /thora|chest|lung|pulmon|cardiac|heart|sterno|cabg|coronary|oesoph|esoph/i;
const NONE = /^\s*(none|no|nil|n\/a)?\.?\s*$/i;

/** An event dated after the flight is a wrong date, so it counts as recent. */
function within(days: number | null, limit: number): boolean {
  return days !== null && days < limit;
}

function days(n: number | null): string {
  return n === 1 ? '1 day' : `${n} days`;
}

export function ruleContext(d: MedifAssessment): RuleContext {
  const flightDate = d.outboundDate || todayIso();
  const isMultiple = d.pregnancyType === 'twins' || d.pregnancyType === 'multiple';
  const weeks = d.isPregnant === 'yes' ? d.gestationWeeks : null;
  return {
    mi: daysBetween(d.recentMiDate, flightDate),
    stent: daysBetween(d.recentStentDate, flightDate),
    pneumothorax: daysBetween(d.recentPneumothoraxDate, flightDate),
    pulmonaryEmbolism: daysBetween(d.recentPulmonaryEmbolismDate, flightDate),
    surgery: daysBetween(d.lastSurgeryDate, flightDate),
    dvt: daysBetween(d.recentDvtDate, flightDate),
    stroke: daysBetween(d.recentStrokeDate, flightDate),
    symptoms: daysBetween(d.lastSymptomDate, flightDate),
    singletonWeeks: isMultiple ? null : weeks,
    multipleWeeks: isMultiple ? weeks : null,
    validUntil: d.validUntilDate || addDaysIso(d.physicianSignatureDate, 10)
  };
}

export const FITNESS_RULES: FitnessRule[] = [
  {
    id: 'R-CARDIAC-ACUTE-MI-7D',
    category: 'cardiovascular',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'cardiac-acute',
    action: 'Do not fly; reassess at least 7 days after the infarction.',
    fires: (d, c) => within(c.mi, 7),
    describe: (_d, c) =>
      `Acute myocardial infarction, ${days(c.mi)} before the flight (under 7 days)`
  },
  {
    id: 'R-CARDIAC-MI-14D',
    category: 'cardiovascular',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'cardiac-acute',
    action: 'Medical-desk clearance; confirm there were no complications.',
    fires: (d, c) =>
      c.mi !== null && c.mi >= 7 && c.mi <= 14 && d.nyhaClass !== 'III' && d.nyhaClass !== 'IV',
    describe: (_d, c) => `Myocardial infarction ${days(c.mi)} before the flight (7 to 14 days)`
  },
  {
    id: 'R-CARDIAC-MI-COMPLICATED-6W',
    category: 'cardiovascular',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'cardiac-acute',
    action: 'Submit to airline medical desk; senior physician review.',
    fires: (d, c) =>
      c.mi !== null && c.mi >= 7 && c.mi < 42 && (d.nyhaClass === 'III' || d.nyhaClass === 'IV'),
    describe: (d, c) =>
      `Myocardial infarction ${days(c.mi)} before the flight with NYHA class ${d.nyhaClass}`
  },
  {
    id: 'R-CARDIAC-STENT-5D',
    category: 'cardiovascular',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'cardiac-acute',
    action: 'Medical-desk clearance; document antiplatelet therapy.',
    fires: (d, c) => within(c.stent, 5),
    describe: (_d, c) => `Coronary stent ${days(c.stent)} before the flight (under 5 days)`
  },
  {
    id: 'R-CARDIAC-UNSTABLE-ANGINA',
    category: 'cardiovascular',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'cardiac-acute',
    action: 'Stabilize before travel; cardiologist review.',
    fires: (d) => d.unstableAngina === 'yes',
    describe: () => 'Unstable angina'
  },
  {
    id: 'R-CARDIAC-NYHA-IV',
    category: 'cardiovascular',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'cardiac-acute',
    action: 'Medical-desk clearance; consider escort.',
    fires: (d) => d.nyhaClass === 'IV',
    describe: () => 'NYHA class IV: symptoms at rest'
  },
  {
    id: 'R-CARDIAC-HEART-FAILURE',
    category: 'cardiovascular',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'cardiac-acute',
    action: 'Document supplemental oxygen need.',
    fires: (d) =>
      d.nyhaClass === 'III' &&
      (d.exerciseToleranceMetres === null || d.exerciseToleranceMetres < 50),
    describe: (d) =>
      `NYHA class III with exercise tolerance ${d.exerciseToleranceMetres === null ? 'not recorded' : `${d.exerciseToleranceMetres} m`}`
  },
  {
    id: 'R-RESP-PNEUMOTHORAX-14D',
    category: 'respiratory',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'pulmonary-acute',
    action: 'Do not fly; gas-expansion risk.',
    fires: (d, c) => within(c.pneumothorax, 14),
    describe: (_d, c) => `Pneumothorax ${days(c.pneumothorax)} before the flight (under 14 days)`
  },
  {
    id: 'R-RESP-HYPOXIA-SEVERE',
    category: 'respiratory',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'severe-hypoxia',
    action: 'Do not fly without supplemental oxygen and medical clearance.',
    fires: (d) => d.restingSpo2Percent !== null && d.restingSpo2Percent < 85,
    describe: (d) => `Resting SpO2 ${d.restingSpo2Percent}% (under 85%)`
  },
  {
    id: 'R-RESP-HYPOXIA-MODERATE',
    category: 'respiratory',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'severe-hypoxia',
    action: 'Supplemental oxygen likely required; hypoxic challenge test.',
    fires: (d) =>
      d.restingSpo2Percent !== null && d.restingSpo2Percent >= 85 && d.restingSpo2Percent <= 92,
    describe: (d) => `Resting SpO2 ${d.restingSpo2Percent}% (85 to 92%)`
  },
  {
    id: 'R-RESP-HCT-FAIL',
    category: 'respiratory',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'severe-hypoxia',
    action: 'Do not fly without supplemental oxygen and medical clearance.',
    fires: (d) => d.hypoxicChallengeResult === 'fail',
    describe: () => 'Hypoxic challenge test failed'
  },
  {
    id: 'R-RESP-HCT-BORDERLINE',
    category: 'respiratory',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'severe-hypoxia',
    action: 'Document predicted in-flight SpO2; arrange oxygen.',
    fires: (d) => d.hypoxicChallengeResult === 'borderline',
    describe: () => 'Hypoxic challenge test borderline'
  },
  {
    id: 'R-RESP-COPD-SEVERE',
    category: 'respiratory',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'other',
    action: 'Senior physician review.',
    fires: (d) => d.copdSeverity === 'severe',
    describe: () => 'Severe COPD'
  },
  {
    id: 'R-RESP-ASTHMA-UNCONTROLLED',
    category: 'respiratory',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'other',
    action: 'Stabilize before travel; rescue inhaler in cabin.',
    fires: (d) => d.asthmaSeverity === 'severe-uncontrolled',
    describe: () => 'Severe uncontrolled asthma'
  },
  {
    id: 'R-RESP-PE-6W',
    category: 'respiratory',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'pulmonary-acute',
    action: 'Confirm anticoagulation stable for at least 7 days.',
    fires: (d, c) => within(c.pulmonaryEmbolism, 42),
    describe: (_d, c) =>
      `Pulmonary embolism ${days(c.pulmonaryEmbolism)} before the flight (under 6 weeks)`
  },
  {
    id: 'R-EVENT-LAPAROTOMY-14D',
    category: 'recent-event',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'other',
    action: 'Document wound closure; gas-expansion risk.',
    fires: (d, c) => within(c.surgery, 14) && ABDOMEN.test(d.lastSurgerySite),
    describe: (_d, c) => `Abdominal surgery ${days(c.surgery)} before the flight (under 14 days)`
  },
  {
    id: 'R-EVENT-THORACIC-21D',
    category: 'recent-event',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'other',
    action: 'Senior physician review.',
    fires: (d, c) => within(c.surgery, 21) && THORAX.test(d.lastSurgerySite),
    describe: (_d, c) => `Thoracic surgery ${days(c.surgery)} before the flight (under 21 days)`
  },
  {
    id: 'R-EVENT-SURGERY-OTHER',
    category: 'recent-event',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'other',
    action: 'Confirm wound healing and fitness to travel with the surgical team.',
    fires: (d, c) =>
      !ABDOMEN.test(d.lastSurgerySite) &&
      !THORAX.test(d.lastSurgerySite) &&
      within(c.surgery, d.lastSurgerySite.trim() === '' ? 21 : 10),
    describe: (d, c) =>
      `Surgery ${days(c.surgery)} before the flight (${d.lastSurgerySite.trim() === '' ? 'site not recorded' : d.lastSurgerySite.trim()})`
  },
  {
    id: 'R-EVENT-STROKE-14D',
    category: 'recent-event',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'other',
    action: 'Medical-desk clearance; document mobility status.',
    fires: (d, c) => within(c.stroke, 14),
    describe: (_d, c) => `Stroke ${days(c.stroke)} before the flight (under 14 days)`
  },
  {
    id: 'R-EVENT-DVT-6W',
    category: 'recent-event',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'other',
    action: 'Confirm anticoagulation; compression hose.',
    fires: (d, c) => within(c.dvt, 42),
    describe: (_d, c) => `Deep vein thrombosis ${days(c.dvt)} before the flight (under 6 weeks)`
  },
  {
    id: 'R-EVENT-SCUBA-24H',
    category: 'recent-event',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'gas-expansion',
    action: 'Wait at least 24 hours after the last dive (48 hours if decompression was needed).',
    fires: (d) => d.scubaDivingWithin24h === 'yes',
    describe: () => 'Scuba diving within 24 hours of departure'
  },
  {
    id: 'R-EVENT-FRACTURE-CAST',
    category: 'recent-event',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'gas-expansion',
    action: 'Split or bivalve the cast; gas-expansion risk.',
    fires: (d, c) => d.recentFractureCast === 'yes' && (c.surgery === null || c.surgery <= 2),
    describe: (_d, c) =>
      `Recent fracture cast, ${c.surgery === null ? 'date not recorded' : `${days(c.surgery)} before the flight`}`
  },
  {
    id: 'R-GAS-INTRA-OCULAR',
    category: 'gas-expansion',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'gas-expansion',
    action: 'Do not fly until the gas is reabsorbed (typically 2 to 6 weeks).',
    fires: (d) => d.cabinGasRisk === 'intra-ocular-gas',
    describe: () => 'Gas in the eye'
  },
  {
    id: 'R-GAS-INTRA-CRANIAL-7D',
    category: 'gas-expansion',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'gas-expansion',
    action: 'Confirm radiology shows no residual gas.',
    fires: (d, c) =>
      d.cabinGasRisk === 'intra-cranial-gas' && (c.surgery === null || c.surgery < 7),
    describe: (_d, c) =>
      `Gas in the skull, surgery ${c.surgery === null ? 'date not recorded' : `${days(c.surgery)} before the flight`}`
  },
  {
    id: 'R-GAS-INTRA-ABDOMINAL-7D',
    category: 'gas-expansion',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'gas-expansion',
    action: 'Confirm radiology shows no residual gas.',
    fires: (d, c) =>
      d.cabinGasRisk === 'intra-abdominal-gas' && (c.surgery === null || c.surgery < 7),
    describe: (_d, c) =>
      `Gas in the abdomen, surgery ${c.surgery === null ? 'date not recorded' : `${days(c.surgery)} before the flight`}`
  },
  {
    id: 'R-GAS-RESIDUAL',
    category: 'gas-expansion',
    band: 'requires-review',
    priority: 'high',
    flagCategory: 'gas-expansion',
    action: 'Confirm radiology shows no residual gas before clearance.',
    fires: (d, c) =>
      (d.cabinGasRisk === 'intra-cranial-gas' || d.cabinGasRisk === 'intra-abdominal-gas') &&
      c.surgery !== null &&
      c.surgery >= 7,
    describe: (_d, c) => `Trapped gas still recorded ${days(c.surgery)} after surgery`
  },
  {
    id: 'R-GAS-PNEUMOTHORAX-PRESENT',
    category: 'gas-expansion',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'gas-expansion',
    action: 'Definitive resolution required.',
    fires: (d) => d.cabinGasRisk === 'pneumothorax',
    describe: () => 'Pneumothorax present'
  },
  {
    id: 'R-GAS-PLASTER-CAST',
    category: 'gas-expansion',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'gas-expansion',
    action: 'Split or bivalve the cast before the flight.',
    fires: (d) => d.cabinGasRisk === 'plaster-cast',
    describe: () => 'Air trapped in a plaster cast'
  },
  {
    id: 'R-GAS-OTHER',
    category: 'gas-expansion',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'gas-expansion',
    action: 'Medical-desk review of the site and amount of gas.',
    fires: (d) => d.cabinGasRisk === 'other',
    describe: () => 'Other trapped-gas risk'
  },
  {
    id: 'R-PREG-SINGLETON-36W',
    category: 'pregnancy',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'late-pregnancy',
    action: 'Do not fly; reassess after delivery.',
    fires: (d, c) => c.singletonWeeks !== null && c.singletonWeeks > 36,
    describe: (_d, c) => `Pregnancy at ${c.singletonWeeks} weeks (over 36)`
  },
  {
    id: 'R-PREG-SINGLETON-28-36W',
    category: 'pregnancy',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'late-pregnancy',
    action: 'Carrier certificate required.',
    fires: (d, c) => c.singletonWeeks !== null && c.singletonWeeks >= 28 && c.singletonWeeks <= 36,
    describe: (_d, c) => `Pregnancy at ${c.singletonWeeks} weeks (28 to 36)`
  },
  {
    id: 'R-PREG-MULTIPLE-32W',
    category: 'pregnancy',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'late-pregnancy',
    action: 'Do not fly.',
    fires: (d, c) => c.multipleWeeks !== null && c.multipleWeeks > 32,
    describe: (_d, c) => `Multiple pregnancy at ${c.multipleWeeks} weeks (over 32)`
  },
  {
    id: 'R-PREG-MULTIPLE-24-32W',
    category: 'pregnancy',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'late-pregnancy',
    action: 'Carrier certificate required.',
    fires: (d, c) => c.multipleWeeks !== null && c.multipleWeeks >= 24 && c.multipleWeeks <= 32,
    describe: (_d, c) => `Multiple pregnancy at ${c.multipleWeeks} weeks (24 to 32)`
  },
  {
    id: 'R-PREG-COMPLICATIONS',
    category: 'pregnancy',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'late-pregnancy',
    action: 'Obstetrician sign-off; medical-desk review.',
    fires: (d) => d.isPregnant === 'yes' && !NONE.test(d.pregnancyComplications),
    describe: () => 'Pregnancy complications recorded'
  },
  {
    id: 'R-COMM-ACTIVE',
    category: 'communicable',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'communicable',
    action: 'Do not fly; passenger is in infectious period.',
    fires: (d) => d.communicableDiseaseStatus === 'infectious',
    describe: () => 'Communicable disease in the infectious period'
  },
  {
    id: 'R-COMM-ISOLATION',
    category: 'communicable',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'communicable',
    action: 'Do not fly until isolation lifted.',
    fires: (d) => d.isolationRequired === 'yes',
    describe: () => 'Isolation required'
  },
  {
    id: 'R-COMM-CONVALESCENT',
    category: 'communicable',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'communicable',
    action: 'Document negative test or clearance.',
    fires: (d, c) =>
      d.communicableDiseaseStatus === 'convalescent' && (c.symptoms === null || c.symptoms < 7),
    describe: (_d, c) =>
      `Convalescent, last symptoms ${c.symptoms === null ? 'date not recorded' : `${days(c.symptoms)} before the flight`}`
  },
  {
    id: 'R-HAEM-SEVERE-ANAEMIA',
    category: 'haematology',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'severe-anaemia',
    action: 'Transfuse or treat; reassess after recovery.',
    fires: (d) => d.haemoglobinGPerL !== null && d.haemoglobinGPerL < 75,
    describe: (d) => `Haemoglobin ${d.haemoglobinGPerL} g/L (under 75)`
  },
  {
    id: 'R-HAEM-MODERATE-ANAEMIA',
    category: 'haematology',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'severe-anaemia',
    action: 'Senior physician review; supplemental oxygen may help.',
    fires: (d) =>
      d.haemoglobinGPerL !== null && d.haemoglobinGPerL >= 75 && d.haemoglobinGPerL <= 90,
    describe: (d) => `Haemoglobin ${d.haemoglobinGPerL} g/L (75 to 90)`
  },
  {
    id: 'R-EQUIP-O2-HIGH-FLOW',
    category: 'equipment',
    band: 'requires-review',
    priority: 'high',
    flagCategory: 'high-flow-oxygen',
    action: 'Dangerous-goods declaration mandatory.',
    fires: (d) =>
      d.requiresSupplementalOxygen === 'yes' &&
      d.oxygenFlowRateLpm !== null &&
      d.oxygenFlowRateLpm > 4,
    describe: (d) => `Supplemental oxygen ${d.oxygenFlowRateLpm} L/min (over 4)`
  },
  {
    id: 'R-EQUIP-O2-LOW-FLOW',
    category: 'equipment',
    band: 'fit-with-conditions',
    priority: 'low',
    flagCategory: 'other',
    action: 'Document flow rate on booking.',
    fires: (d) =>
      d.requiresSupplementalOxygen === 'yes' &&
      (d.oxygenFlowRateLpm === null || d.oxygenFlowRateLpm <= 4),
    describe: (d) =>
      `Supplemental oxygen, ${d.oxygenFlowRateLpm === null ? 'flow rate not recorded' : `${d.oxygenFlowRateLpm} L/min`}`
  },
  {
    id: 'R-EQUIP-POC',
    category: 'equipment',
    band: 'fit-with-conditions',
    priority: 'low',
    flagCategory: 'battery-device',
    action: 'Confirm the airline accepts the device.',
    fires: (d) => d.requiresPoc === 'yes',
    describe: () => 'Portable oxygen concentrator in the cabin'
  },
  {
    id: 'R-EQUIP-POC-BATTERY',
    category: 'equipment',
    band: 'requires-review',
    priority: 'high',
    flagCategory: 'battery-device',
    action: 'Provide additional batteries to meet the 150% margin.',
    fires: (d) =>
      d.requiresPoc === 'yes' &&
      d.pocBatteryHours !== null &&
      d.sectorDurationMinutes !== null &&
      d.pocBatteryHours * 60 < d.sectorDurationMinutes * 1.5,
    describe: (d) =>
      `Concentrator batteries last ${d.pocBatteryHours} h; the sector needs ${(((d.sectorDurationMinutes ?? 0) * 1.5) / 60).toFixed(1)} h`
  },
  {
    id: 'R-EQUIP-STRETCHER',
    category: 'equipment',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'stretcher-required',
    action: 'Sector-specific approval.',
    fires: (d) => d.requiresStretcher === 'yes',
    describe: () => 'Stretcher required'
  },
  {
    id: 'R-EQUIP-INCUBATOR',
    category: 'equipment',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'incubator-required',
    action: 'Sector-specific approval.',
    fires: (d) => d.requiresIncubator === 'yes',
    describe: () => 'Infant incubator required'
  },
  {
    id: 'R-EQUIP-IV-PUMP',
    category: 'equipment',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'battery-device',
    action: 'Dangerous-goods clearance for battery.',
    fires: (d) => d.requiresIvPump === 'yes',
    describe: () => 'IV pump in the cabin'
  },
  {
    id: 'R-EQUIP-BATTERY-DEVICE',
    category: 'equipment',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'battery-device',
    action: 'IATA dangerous-goods packing instruction 967 or 970 compliance.',
    fires: (d) => d.dangerousGoodsBatteryDeclaration === 'yes',
    describe: () => 'Battery-powered medical device'
  },
  {
    id: 'R-EQUIP-MEDICAL-ESCORT',
    category: 'equipment',
    band: 'fit-with-conditions',
    priority: 'low',
    flagCategory: 'mobility',
    action: 'Confirm the escort is booked on every sector.',
    fires: (d) => d.requiresMedicalEscort === 'yes',
    describe: () => 'Medical escort required'
  },
  {
    id: 'R-COMP-PSYCHIATRIC',
    category: 'composite',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'psychiatric',
    action: 'Document escort arrangement; sedation plan.',
    fires: (d) => d.reasonPsychiatric === 'yes',
    describe: () => 'Psychiatric clearance needed'
  },
  {
    id: 'R-COMP-PHYSICIAN-UNFIT',
    category: 'composite',
    band: 'unfit-to-fly',
    priority: 'high',
    flagCategory: 'other',
    action: 'Defer to physician declaration.',
    fires: (d) => d.physicianDeclaration === 'unfit',
    describe: () => 'The physician declares the passenger unfit to fly'
  },
  {
    id: 'R-COMP-PHYSICIAN-UNDETERMINED',
    category: 'composite',
    band: 'requires-review',
    priority: 'high',
    flagCategory: 'other',
    action: 'Submit to airline medical desk; specialist opinion.',
    fires: (d) => d.physicianDeclaration === 'unable-to-determine',
    describe: () => 'The physician cannot determine fitness to fly'
  },
  {
    id: 'R-COMP-PHYSICIAN-CONDITIONAL',
    category: 'composite',
    band: 'fit-with-conditions',
    priority: 'low',
    flagCategory: 'other',
    action: 'Defer to physician declaration.',
    fires: (d) => d.physicianDeclaration === 'fit-with-conditions',
    describe: () => 'The physician declares the passenger fit with conditions'
  },
  {
    id: 'R-COMP-FORM-EXPIRED',
    category: 'composite',
    band: 'requires-review',
    priority: 'medium',
    flagCategory: 'other',
    action: 'Re-sign the form closer to travel.',
    fires: (d, c) => c.validUntil !== '' && !!d.outboundDate && c.validUntil < d.outboundDate,
    describe: (_d, c) => `The form is valid until ${c.validUntil}, before the outbound flight`
  }
];
