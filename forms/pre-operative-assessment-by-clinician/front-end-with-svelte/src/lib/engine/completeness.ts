import type { ClinicianAssessment } from './types.js';

// Which answers the scores need, and which are still missing. An unanswered
// question is not a normal answer, so a reassuring result is withheld until
// every item is answered (spec/index.md, "Incomplete assessments").

/** A scored item: its name, and whether it still needs an answer. */
type ScoredItem = [name: string, unanswered: (d: ClinicianAssessment) => boolean];

const blank = (v: unknown): boolean => v === '' || v === null || v === undefined;

/** Diabetes detail is only asked of patients who may have diabetes. */
const noDiabetes = (d: ClinicianAssessment): boolean => d.endocrine.diabetesType === 'none';

export const ASA_ITEMS: ScoredItem[] = [
  ['systolic blood pressure', (d) => blank(d.vitals.systolicBp)],
  ['diastolic blood pressure', (d) => blank(d.vitals.diastolicBp)],
  ['oxygen saturation', (d) => blank(d.vitals.spo2Percent)],
  ['weight', (d) => blank(d.patient.weightKg)],
  ['height', (d) => blank(d.patient.heightCm)],
  ['ischaemic heart disease', (d) => blank(d.cardiovascular.historyIhd)],
  ['myocardial infarction within 3 months', (d) => blank(d.cardiovascular.recentMiWithin3Months)],
  ['active angina', (d) => blank(d.cardiovascular.activeAngina)],
  ['severe valve dysfunction', (d) => blank(d.cardiovascular.severeValveDysfunction)],
  ['pacemaker or ICD', (d) => blank(d.cardiovascular.pacemakerOrIcd)],
  ['stroke or TIA', (d) => blank(d.cardiovascular.historyStrokeTia)],
  ['recent stroke or TIA', (d) => blank(d.neurological.recentStrokeTia)],
  ['asthma', (d) => blank(d.respiratory.asthma)],
  ['COPD', (d) => blank(d.respiratory.copd)],
  ['smoking status', (d) => blank(d.respiratory.smokingStatus)],
  ['diabetes type', (d) => blank(d.endocrine.diabetesType)],
  ['diabetes control', (d) => !noDiabetes(d) && blank(d.endocrine.diabetesControl)],
  ['dialysis', (d) => blank(d.renalHepatic.dialysisStatus)],
  ['chronic liver disease', (d) => blank(d.renalHepatic.chronicLiverDisease)],
  ['Clinical Frailty Scale', (d) => blank(d.functionalCapacity.clinicalFrailtyScale)]
];

export const RCRI_ITEMS: ScoredItem[] = [
  ['surgical severity', (d) => blank(d.surgery.surgicalSeverity)],
  ['ischaemic heart disease', (d) => blank(d.cardiovascular.historyIhd)],
  ['heart failure', (d) => blank(d.cardiovascular.historyChf)],
  ['stroke or TIA', (d) => blank(d.cardiovascular.historyStrokeTia)],
  ['insulin treatment', (d) => !noDiabetes(d) && blank(d.endocrine.diabetesOnInsulin)],
  ['creatinine', (d) => blank(d.renalHepatic.creatinineUmolL)]
];

export const STOPBANG_ITEMS_NEEDED: ScoredItem[] = [
  ['STOP-BANG snoring', (d) => blank(d.airway.stopbangSnoring)],
  ['STOP-BANG tiredness', (d) => blank(d.airway.stopbangTired)],
  ['STOP-BANG observed apnoea', (d) => blank(d.airway.stopbangObservedApnoea)],
  ['STOP-BANG blood pressure', (d) => blank(d.airway.stopbangPressure)],
  ['STOP-BANG BMI', (d) => blank(d.airway.stopbangBmiGt35)],
  ['STOP-BANG age', (d) => blank(d.airway.stopbangAgeGt50)],
  ['STOP-BANG neck', (d) => blank(d.airway.stopbangNeckGt40)],
  ['STOP-BANG gender', (d) => blank(d.airway.stopbangMale)]
];

const AIRWAY_ITEMS: ScoredItem[] = [['Mallampati class', (d) => blank(d.airway.mallampatiClass)]];

export const FRIED_ITEMS: ScoredItem[] = [
  ['Fried weakness', (d) => blank(d.functionalCapacity.friedWeakness)],
  ['Fried slowness', (d) => blank(d.functionalCapacity.friedSlowness)],
  ['Fried low physical activity', (d) => blank(d.functionalCapacity.friedLowPhysicalActivity)],
  ['Fried exhaustion', (d) => blank(d.functionalCapacity.friedExhaustion)],
  ['Fried weight loss', (d) => blank(d.functionalCapacity.friedUnintentionalWeightLoss)]
];

/** The Fried phenotype is optional, so it only counts once it has been started. */
function friedItems(d: ClinicianAssessment): ScoredItem[] {
  return missing(d, FRIED_ITEMS).length === FRIED_ITEMS.length ? [] : FRIED_ITEMS;
}

/** The names of the items in `items` that are still unanswered. */
export function missing(d: ClinicianAssessment, items: ScoredItem[]): string[] {
  return items.filter(([, unanswered]) => unanswered(d)).map(([name]) => name);
}

/** Every unanswered scored item, each named once. */
export function missingItems(d: ClinicianAssessment): string[] {
  return [
    ...new Set(
      missing(d, [
        ...ASA_ITEMS,
        ...AIRWAY_ITEMS,
        ...RCRI_ITEMS,
        ...STOPBANG_ITEMS_NEEDED,
        ...friedItems(d)
      ])
    )
  ];
}

/** Name up to eight items and count the rest, to fit a flag description. */
export function listItems(names: string[]): string {
  const shown = names.slice(0, 8).join(', ');
  return names.length > 8 ? `${shown} and ${names.length - 8} more` : shown;
}

/** Text for a band or score: "Incomplete" when withheld, "At least …" when provisional. */
export function resultText(value: string | number | null, provisional: boolean): string {
  if (value === '' || value === null) return 'Incomplete';
  return provisional ? `At least ${value}` : String(value);
}
