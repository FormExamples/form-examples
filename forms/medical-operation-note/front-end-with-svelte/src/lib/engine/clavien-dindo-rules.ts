import type { ClavienDindoGrade, CompositeRisk, FiredRule, OperationNote } from './types.js';

/** Dindo D, Demartines N, Clavien PA. Ann Surg 2004;240(2):205-213. */
export const CLAVIEN_DINDO: Record<
  ClavienDindoGrade,
  { band: CompositeRisk; description: string }
> = {
  '0': { band: 'routine', description: 'No complication' },
  I: {
    band: 'complicated',
    description:
      'Deviation from the normal course needing at most simple drugs such as antiemetics or analgesics'
  },
  II: {
    band: 'complicated',
    description: 'Drug treatment required, including blood transfusion and parenteral nutrition'
  },
  IIIa: { band: 'high-risk', description: 'Intervention not under general anaesthesia' },
  IIIb: { band: 'high-risk', description: 'Intervention under general anaesthesia' },
  IVa: { band: 'critical', description: 'Life-threatening: single-organ dysfunction' },
  IVb: { band: 'critical', description: 'Life-threatening: multi-organ dysfunction' },
  V: { band: 'critical', description: 'Death of the patient' }
};

/** The recorded grade; a complication with no grade is at least "complicated". */
export function applyClavienDindoRules(d: OperationNote): FiredRule[] {
  const grade = d.safety.clavienDindoGrade;
  if (grade !== '' && grade !== '0') {
    return [
      {
        ruleId: `R-CD-${grade}`,
        instrument: 'clavien-dindo',
        grade,
        band: CLAVIEN_DINDO[grade].band,
        category: 'complication',
        description: `Clavien–Dindo ${grade}: ${CLAVIEN_DINDO[grade].description}`
      }
    ];
  }
  if (d.safety.intraOpComplication === 'yes') {
    return [
      {
        ruleId: 'R-CD-ungraded',
        instrument: 'clavien-dindo',
        grade: 'ungraded',
        band: 'complicated',
        category: 'complication',
        description: 'Intra-operative complication with no Clavien–Dindo grade'
      }
    ];
  }
  return [];
}
