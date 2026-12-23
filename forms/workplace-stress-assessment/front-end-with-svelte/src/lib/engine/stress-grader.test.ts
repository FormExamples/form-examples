import { describe, it, expect } from 'vitest';
import { gradeStress, classifyDomainMean, gradeDomain } from './stress-grader';
import { stressItems } from './rules';
import type { AssessmentData } from './types';

/** A fully-blank assessment (kept local so the test has no store/$app deps). */
function blank(): AssessmentData {
  return {
    demographics: { department: '', tenureBand: '', hoursBand: '' },
    demands: {
      dem1: null,
      dem2: null,
      dem3: null,
      dem4: null,
      dem5: null,
      dem6: null,
      dem7: null,
      dem8: null
    },
    control: { ctrl1: null, ctrl2: null, ctrl3: null, ctrl4: null, ctrl5: null, ctrl6: null },
    managerSupport: { ms1: null, ms2: null, ms3: null, ms4: null, ms5: null },
    peerSupport: { ps1: null, ps2: null, ps3: null, ps4: null },
    relationships: { rel1: null, rel2: null, rel3: null, rel4: null },
    role: { role1: null, role2: null, role3: null, role4: null, role5: null },
    change: { chg1: null, chg2: null, chg3: null },
    additionalComments: {
      mostStressfulAspect: '',
      suggestionsForImprovement: '',
      otherComments: ''
    }
  };
}

describe('classifyDomainMean', () => {
  it('maps means to HSE concern categories (demands benchmarks)', () => {
    // HSE Analysis Tool user manual, appendix B, table 2.
    expect(classifyDomainMean('demands', 4.25)).toBe('low');
    expect(classifyDomainMean('demands', 3.5)).toBe('moderate');
    expect(classifyDomainMean('demands', 2.875)).toBe('high');
    expect(classifyDomainMean('demands', 2.75)).toBe('very-high');
    expect(classifyDomainMean('control', 26 / 6)).toBe('low');
    expect(classifyDomainMean('control', 16 / 6)).toBe('high');
    expect(classifyDomainMean('change', 11 / 3)).toBe('moderate');
    expect(classifyDomainMean('role', 4.8)).toBe('high');
    expect(classifyDomainMean('role', 4.2)).toBe('very-high');
  });

  it('uses the published response scale for each item', () => {
    const agreement = stressItems.filter((i) => i.scale === 'agreement').map((i) => i.id);
    expect(agreement).toEqual([
      ...['ctrl5', 'ctrl6', 'ms3', 'ms4', 'ms5', 'ps2', 'ps3', 'ps4', 'rel4'],
      ...['chg1', 'chg2', 'chg3']
    ]);
  });

  it('returns empty for a null mean', () => {
    expect(classifyDomainMean('demands', null)).toBe('');
  });
});

describe('gradeDomain', () => {
  it('reverse-codes negatively-worded demands items', () => {
    const d = blank();
    // All demands raw = 5 (Always). Reverse-coded => 1 each, mean 1.0.
    d.demands = { dem1: 5, dem2: 5, dem3: 5, dem4: 5, dem5: 5, dem6: 5, dem7: 5, dem8: 5 };
    const { result } = gradeDomain(d, 'demands');
    expect(result.mean).toBe(1);
    expect(result.answeredCount).toBe(8);
    expect(result.totalCount).toBe(8);
    expect(result.category).toBe('very-high');
  });

  it('does not reverse-code positively-worded control items', () => {
    const d = blank();
    // All control raw = 5 => mean 5.0 (favourable).
    d.control = { ctrl1: 5, ctrl2: 5, ctrl3: 5, ctrl4: 5, ctrl5: 5, ctrl6: 5 };
    const { result } = gradeDomain(d, 'control');
    expect(result.mean).toBe(5);
    expect(result.category).toBe('low');
  });

  it('returns a null mean for an unanswered domain', () => {
    const { result } = gradeDomain(blank(), 'role');
    expect(result.mean).toBeNull();
    expect(result.answeredCount).toBe(0);
    expect(result.category).toBe('');
  });
});

describe('gradeStress', () => {
  it('withholds a low domain, and shows a proven minimum, while items are unanswered', () => {
    const d = blank();
    d.control = { ctrl1: 5, ctrl2: 5, ctrl3: 5, ctrl4: 5, ctrl5: 5, ctrl6: null };
    let g = gradeStress(d);
    expect(g.domains.control).toMatchObject({ mean: null, category: '', provisional: false });
    expect(g.overallRisk).toBe('');
    d.demands = { ...d.demands, dem1: 5, dem2: 5, dem3: 5, dem4: 5 };
    g = gradeStress(d);
    expect(g.domains.demands).toMatchObject({
      mean: null,
      meanHighestPossible: 3,
      category: 'high',
      provisional: true
    });
    expect(g.overallRisk).toBe('high');
    expect(g.provisional).toBe(true);
    expect(g.additionalFlags.map((f) => f.id)).toContain('FLAG-INCOMPLETE-001');
  });

  it('flags bullying reported as "sometimes", as HSE does', () => {
    const d = blank();
    d.relationships = { rel1: 1, rel2: 1, rel3: 3, rel4: 1 };
    expect(gradeStress(d).additionalFlags.map((f) => f.id)).toContain('FLAG-REL-BULLY');
  });

  it('grades a fully-blank assessment as not-assessed', () => {
    const g = gradeStress(blank());
    expect(g.answeredCount).toBe(0);
    expect(g.overallRisk).toBe('');
    expect(g.firedRules).toHaveLength(0);
  });

  it('overall risk is the worst domain category', () => {
    const d = blank();
    // control favourable (low concern)
    d.control = { ctrl1: 5, ctrl2: 5, ctrl3: 5, ctrl4: 5, ctrl5: 5, ctrl6: 5 };
    // demands all "always" => reverse-coded 1.0 => very-high concern
    d.demands = { dem1: 5, dem2: 5, dem3: 5, dem4: 5, dem5: 5, dem6: 5, dem7: 5, dem8: 5 };
    const g = gradeStress(d);
    expect(g.domains.control.category).toBe('low');
    expect(g.domains.demands.category).toBe('very-high');
    expect(g.overallRisk).toBe('very-high');
    expect(g.answeredCount).toBe(14);
  });

  it('flags reported harassment / bullying regardless of domain mean', () => {
    const d = blank();
    d.relationships = { rel1: 5, rel2: 1, rel3: 5, rel4: 1 };
    const g = gradeStress(d);
    const ids = g.additionalFlags.map((f) => f.id);
    expect(ids).toContain('FLAG-REL-HARASS');
    expect(ids).toContain('FLAG-REL-BULLY');
  });

  it('flags distress wording and possible PII in free-text comments', () => {
    const d = blank();
    d.additionalComments.otherComments = 'I feel hopeless. Contact me at jane@example.com';
    const g = gradeStress(d);
    const ids = g.additionalFlags.map((f) => f.id);
    expect(ids).toContain('FLAG-TEXT-DISTRESS');
    expect(ids).toContain('FLAG-TEXT-PII');
  });

  it('stamps a timestamp', () => {
    const g = gradeStress(blank());
    expect(() => new Date(g.timestamp).toISOString()).not.toThrow();
  });
});
