import type { ASAGrade, AssessmentData } from './types';

// Which answers the ASA grade needs, and which are still missing. An unanswered
// question is not a normal answer, so ASA I is withheld until every item is
// answered (spec/index.md, "Incomplete assessments").

interface ScoredItem {
  name: string;
  unanswered: (d: AssessmentData) => boolean;
  /** The least the grade can be while this item is unanswered. */
  atLeast?: ASAGrade;
}

const blank = (v: unknown): boolean => v === '' || v === null || v === undefined;

const hasDiabetes = (d: AssessmentData): boolean =>
  d.endocrine.diabetes !== '' && d.endocrine.diabetes !== 'none';

export const SCORED_ITEMS: ScoredItem[] = [
  { name: 'date of birth', unanswered: (d) => blank(d.demographics.dateOfBirth) },
  { name: 'weight and height', unanswered: (d) => blank(d.demographics.bmi) },
  { name: 'high blood pressure', unanswered: (d) => blank(d.cardiovascular.hypertension) },
  {
    name: 'blood pressure control',
    unanswered: (d) =>
      d.cardiovascular.hypertension === 'yes' && blank(d.cardiovascular.hypertensionControlled),
    atLeast: 2
  },
  {
    name: 'ischaemic heart disease',
    unanswered: (d) => blank(d.cardiovascular.ischemicHeartDisease)
  },
  { name: 'recent heart attack', unanswered: (d) => blank(d.cardiovascular.recentMI) },
  { name: 'heart failure', unanswered: (d) => blank(d.cardiovascular.heartFailure) },
  {
    name: 'heart failure NYHA class',
    unanswered: (d) =>
      d.cardiovascular.heartFailure === 'yes' && blank(d.cardiovascular.heartFailureNYHA),
    atLeast: 2
  },
  { name: 'heart valve disease', unanswered: (d) => blank(d.cardiovascular.valvularDisease) },
  { name: 'arrhythmia', unanswered: (d) => blank(d.cardiovascular.arrhythmia) },
  { name: 'pacemaker or ICD', unanswered: (d) => blank(d.cardiovascular.pacemaker) },
  { name: 'asthma', unanswered: (d) => blank(d.respiratory.asthma) },
  {
    name: 'asthma frequency',
    unanswered: (d) => d.respiratory.asthma === 'yes' && blank(d.respiratory.asthmaFrequency),
    atLeast: 2
  },
  { name: 'COPD', unanswered: (d) => blank(d.respiratory.copd) },
  {
    name: 'COPD severity',
    unanswered: (d) => d.respiratory.copd === 'yes' && blank(d.respiratory.copdSeverity),
    atLeast: 2
  },
  { name: 'sleep apnoea', unanswered: (d) => blank(d.respiratory.osa) },
  { name: 'smoking', unanswered: (d) => blank(d.respiratory.smoking) },
  { name: 'kidney disease', unanswered: (d) => blank(d.renal.ckd) },
  {
    name: 'kidney disease stage',
    unanswered: (d) => d.renal.ckd === 'yes' && blank(d.renal.ckdStage),
    atLeast: 2
  },
  { name: 'dialysis', unanswered: (d) => blank(d.renal.dialysis) },
  { name: 'liver disease', unanswered: (d) => blank(d.hepatic.liverDisease) },
  {
    name: 'cirrhosis',
    unanswered: (d) => d.hepatic.liverDisease === 'yes' && blank(d.hepatic.cirrhosis)
  },
  {
    name: 'Child-Pugh class',
    unanswered: (d) => d.hepatic.cirrhosis === 'yes' && blank(d.hepatic.childPughScore),
    atLeast: 3
  },
  { name: 'diabetes', unanswered: (d) => blank(d.endocrine.diabetes) },
  {
    name: 'diabetes control',
    unanswered: (d) => hasDiabetes(d) && blank(d.endocrine.diabetesControl),
    atLeast: 2
  },
  { name: 'thyroid disease', unanswered: (d) => blank(d.endocrine.thyroidDisease) },
  { name: 'adrenal insufficiency', unanswered: (d) => blank(d.endocrine.adrenalInsufficiency) },
  { name: 'stroke or TIA', unanswered: (d) => blank(d.neurological.strokeOrTIA) },
  { name: 'epilepsy', unanswered: (d) => blank(d.neurological.epilepsy) },
  {
    name: 'epilepsy control',
    unanswered: (d) =>
      d.neurological.epilepsy === 'yes' && blank(d.neurological.epilepsyControlled),
    atLeast: 2
  },
  { name: 'neuromuscular disease', unanswered: (d) => blank(d.neurological.neuromuscularDisease) },
  { name: 'raised intracranial pressure', unanswered: (d) => blank(d.neurological.raisedICP) },
  { name: 'bleeding disorder', unanswered: (d) => blank(d.haematological.bleedingDisorder) },
  { name: 'anticoagulants', unanswered: (d) => blank(d.haematological.onAnticoagulants) },
  { name: 'sickle cell disease', unanswered: (d) => blank(d.haematological.sickleCellDisease) },
  { name: 'anaemia', unanswered: (d) => blank(d.haematological.anaemia) },
  { name: 'alcohol', unanswered: (d) => blank(d.socialHistory.alcohol) },
  { name: 'recreational drugs', unanswered: (d) => blank(d.socialHistory.recreationalDrugs) },
  { name: 'exercise tolerance', unanswered: (d) => blank(d.functionalCapacity.estimatedMETs) }
];

/** The scored items that are still unanswered. */
export function unansweredItems(d: AssessmentData): ScoredItem[] {
  return SCORED_ITEMS.filter((item) => item.unanswered(d));
}

/** Name up to eight items and count the rest, to keep a flag message short. */
export function listItems(names: string[]): string {
  const shown = names.slice(0, 8).join(', ');
  return names.length > 8 ? `${shown} and ${names.length - 8} more` : shown;
}

/** "ASA 2", "At least ASA 2" while items are unanswered, or "Incomplete". */
export function asaGradeText(grade: ASAGrade | null, provisional: boolean): string {
  if (grade === null) return 'Incomplete';
  return provisional ? `At least ASA ${grade}` : `ASA ${grade}`;
}
