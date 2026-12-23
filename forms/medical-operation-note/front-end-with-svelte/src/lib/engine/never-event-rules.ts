import type { FiredRule, OperationNote } from './types.js';

/** Surgical events on the NHS England Never Events list. */
export const NEVER_EVENT_TYPES: Record<string, string> = {
  'wrong-site': 'Wrong-site surgery',
  'wrong-side': 'Wrong-side surgery',
  'wrong-patient': 'Wrong-patient surgery',
  'wrong-procedure': 'Wrong-procedure surgery',
  'wrong-implant': 'Wrong implant',
  'retained-item': 'Retained foreign object'
};

/** The recorded type as a list key, so "wrong site" and "Wrong-Site" are the same. */
export function neverEventType(d: OperationNote): string {
  const key = d.safety.neverEventType
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');
  if (/^retained/.test(key)) return 'retained-item';
  return key;
}

/** A type chosen while the yes/no question is blank still counts. */
export function neverEventDeclared(d: OperationNote): boolean {
  const flagged = d.safety.neverEventFlagged;
  return flagged === 'yes' || (flagged === '' && neverEventType(d) !== '');
}

export function applyNeverEventRules(d: OperationNote): FiredRule[] {
  const fired: FiredRule[] = [];
  const add = (id: string, description: string) => {
    if (fired.some((r) => r.ruleId === id)) return;
    fired.push({
      ruleId: id,
      instrument: 'never-event',
      grade: 'never-event',
      band: 'critical',
      category: 'never-event',
      description
    });
  };
  if (neverEventDeclared(d)) {
    const type = neverEventType(d);
    if (NEVER_EVENT_TYPES[type]) add(`R-NE-${type}`, NEVER_EVENT_TYPES[type]);
    else add('R-NE-unspecified', 'Never event declared, type not specified');
  }
  if (d.safety.retainedItemSuspected === 'yes') {
    add('R-NE-retained-item', NEVER_EVENT_TYPES['retained-item']);
  }
  return fired;
}
