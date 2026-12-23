import { describe, it, expect } from 'vitest';
import { calculateCssrsGrade, evaluateCriteria } from './cssrs-grader';
import { detectFlaggedIssues } from './flagged-issues';
import { cssrsRules } from './cssrs-rules';
import { behaviourSummary, riskTierDisplay } from './utils';
import type { AssessmentData } from './types';

/**
 * A blank assessment (mirrors the store's `createDefaultAssessment`). Defined
 * locally so the engine tests never import the store, which pulls in the
 * SvelteKit-only `$app/environment` module.
 */
function createDefaultAssessment(): AssessmentData {
  return {
    context: {
      clinicianName: '',
      clinicianRole: '',
      assessedAt: '',
      careSetting: '',
      scaleVersion: '',
      reasonForAssessment: ''
    },
    identification: {
      patientIdentifier: '',
      ageBand: '',
      sex: ''
    },
    ideation: {
      wishToBeDead: '',
      nonSpecificActiveThoughts: '',
      activeIdeationMethods: '',
      activeIdeationIntent: '',
      activeIdeationPlan: '',
      ideationTimeframe: ''
    },
    intensity: {
      ideationFrequency: null,
      ideationDuration: null,
      ideationControllability: null,
      ideationDeterrents: null,
      ideationReasons: null
    },
    behaviour: {
      actualAttempt: '',
      interruptedAttempt: '',
      abortedAttempt: '',
      preparatoryActs: '',
      nonSuicidalSelfInjury: '',
      behaviourRecency: '',
      lifetimeAttemptCount: null,
      mostRecentAttemptDate: ''
    },
    lethality: {
      actualLethality: null,
      potentialLethality: null
    },
    means: {
      accessToLethalMeans: '',
      protectiveFactors: ''
    },
    summary: {
      clinicalNote: ''
    }
  };
}

/** A complete screen: every ideation and behaviour item answered "no". */
function createBaseline(): AssessmentData {
  const d = createDefaultAssessment();
  d.context = {
    clinicianName: 'Dr A. Osei',
    clinicianRole: 'clinician',
    assessedAt: '2026-06-24T09:30',
    careSetting: 'mental-health',
    scaleVersion: 'full',
    reasonForAssessment: 'Routine mental-health review'
  };
  d.identification = { patientIdentifier: 'MH-100482', ageBand: 'adult', sex: 'female' };
  d.ideation = {
    wishToBeDead: 'no',
    nonSpecificActiveThoughts: 'no',
    activeIdeationMethods: 'no',
    activeIdeationIntent: 'no',
    activeIdeationPlan: 'no',
    ideationTimeframe: 'past-month'
  };
  d.behaviour.actualAttempt = 'no';
  d.behaviour.interruptedAttempt = 'no';
  d.behaviour.abortedAttempt = 'no';
  d.behaviour.preparatoryActs = 'no';
  d.behaviour.nonSuicidalSelfInjury = 'no';
  return d;
}

describe('C-SSRS classification engine — ideation levels', () => {
  it('classifies ideation level 0 (none) as low risk', () => {
    const d = createBaseline();
    d.ideation.wishToBeDead = 'no';
    d.ideation.nonSpecificActiveThoughts = 'no';
    const r = calculateCssrsGrade(d);
    expect(r.ideationLevel).toBe(0);
    expect(r.riskTier).toBe('low');
  });

  it('level 1 (wish to be dead) is low risk', () => {
    const d = createBaseline();
    d.ideation.wishToBeDead = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.ideationLevel).toBe(1);
    expect(r.riskTier).toBe('low');
  });

  it('level 2 (non-specific active thoughts) is low risk', () => {
    const d = createBaseline();
    d.ideation.nonSpecificActiveThoughts = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.ideationLevel).toBe(2);
    expect(r.riskTier).toBe('low');
  });

  it('level 3 (active with methods) is moderate risk', () => {
    const d = createBaseline();
    d.ideation.activeIdeationMethods = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.ideationLevel).toBe(3);
    expect(r.riskTier).toBe('moderate');
  });

  it('level 4 (active with intent) is high risk', () => {
    const d = createBaseline();
    d.ideation.activeIdeationIntent = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.ideationLevel).toBe(4);
    expect(r.riskTier).toBe('high');
  });

  it('level 5 (active with plan and intent) is high risk', () => {
    const d = createBaseline();
    d.ideation.activeIdeationPlan = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.ideationLevel).toBe(5);
    expect(r.riskTier).toBe('high');
  });

  it('takes the highest affirmative ideation item even with gaps below', () => {
    const d = createBaseline();
    d.ideation.wishToBeDead = 'yes';
    d.ideation.activeIdeationMethods = 'no';
    d.ideation.activeIdeationIntent = 'yes'; // level 4 set despite level 3 = no
    const r = calculateCssrsGrade(d);
    expect(r.ideationLevel).toBe(4);
  });
});

describe('C-SSRS classification engine — behaviour and lethality', () => {
  it('non-recent suicidal behaviour alone is moderate risk', () => {
    const d = createBaseline();
    d.behaviour.actualAttempt = 'yes';
    d.behaviour.behaviourRecency = 'over-3-months';
    const r = calculateCssrsGrade(d);
    expect(r.suicidalBehaviourPresent).toBe(true);
    expect(r.recentBehaviour).toBe(false);
    expect(r.riskTier).toBe('moderate');
  });

  it('recent suicidal behaviour (within 3 months) is high risk', () => {
    const d = createBaseline();
    d.behaviour.interruptedAttempt = 'yes';
    d.behaviour.behaviourRecency = 'within-3-months';
    const r = calculateCssrsGrade(d);
    expect(r.recentBehaviour).toBe(true);
    expect(r.riskTier).toBe('high');
  });

  it('preparatory acts count as suicidal behaviour', () => {
    const d = createBaseline();
    d.behaviour.preparatoryActs = 'yes';
    d.behaviour.behaviourRecency = 'over-3-months';
    expect(calculateCssrsGrade(d).suicidalBehaviourPresent).toBe(true);
  });

  it('non-suicidal self-injury does NOT count as suicidal behaviour', () => {
    const d = createBaseline();
    d.behaviour.nonSuicidalSelfInjury = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.suicidalBehaviourPresent).toBe(false);
    expect(r.riskTier).toBe('low');
  });

  it('high actual lethality (>= 3) is high risk', () => {
    const d = createBaseline();
    d.behaviour.actualAttempt = 'yes';
    d.behaviour.behaviourRecency = 'over-3-months';
    d.lethality.actualLethality = 3;
    const r = calculateCssrsGrade(d);
    expect(r.highLethality).toBe(true);
    expect(r.riskTier).toBe('high');
  });

  it('actual lethality of 2 is not high lethality', () => {
    const d = createBaseline();
    d.lethality.actualLethality = 2;
    expect(calculateCssrsGrade(d).highLethality).toBe(false);
  });

  it('potential lethality of 2 is high lethality', () => {
    const d = createBaseline();
    d.lethality.actualLethality = 0;
    d.lethality.potentialLethality = 2;
    const r = calculateCssrsGrade(d);
    expect(r.highLethality).toBe(true);
    expect(r.riskTier).toBe('high');
  });

  it('potential lethality of 1 is not high lethality', () => {
    const d = createBaseline();
    d.lethality.actualLethality = 0;
    d.lethality.potentialLethality = 1;
    expect(calculateCssrsGrade(d).highLethality).toBe(false);
  });
});

describe('C-SSRS classification engine — incomplete screens', () => {
  it('withholds the tier for a blank form', () => {
    const r = calculateCssrsGrade(createDefaultAssessment());
    expect(r.ideationLevel).toBeNull();
    expect(r.suicidalBehaviourPresent).toBeNull();
    expect(r.riskTier).toBe('');
    expect(riskTierDisplay(r)).toBe('Incomplete');
    expect(r.managementRecommendation).toContain('Do not treat this screen as low risk');
  });

  it('never reads "yes" to Q1 with the rest blank as low risk', () => {
    const d = createDefaultAssessment();
    d.ideation.wishToBeDead = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.ideationLevel).toBe(1);
    expect(r.riskTier).toBe('');
    const flag = r.flaggedIssues.find((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001');
    expect(flag?.description).toContain('Q5 plan and intent');
  });

  it('accepts blank Q3-Q5 when Q2 is "no" (the screener skips them)', () => {
    const d = createBaseline();
    d.ideation.wishToBeDead = 'yes';
    d.ideation.activeIdeationMethods = '';
    d.ideation.activeIdeationIntent = '';
    d.ideation.activeIdeationPlan = '';
    const r = calculateCssrsGrade(d);
    expect(r.riskTier).toBe('low');
    expect(r.flaggedIssues).toHaveLength(0);
  });

  it('shows High at once when one answer reaches it', () => {
    const d = createDefaultAssessment();
    d.ideation.activeIdeationIntent = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.riskTier).toBe('high');
    expect(r.provisional).toBe(false);
    expect(r.flaggedIssues.some((f) => f.id === 'F-CRISIS-RESPONSE-001')).toBe(true);
  });

  it('shows "at least moderate" when the date of an attempt is unknown', () => {
    const d = createBaseline();
    d.behaviour.actualAttempt = 'yes';
    d.lethality.actualLethality = 1;
    const r = calculateCssrsGrade(d);
    expect(r.recentBehaviour).toBeNull();
    expect(r.riskTier).toBe('moderate');
    expect(r.provisional).toBe(true);
    expect(riskTierDisplay(r)).toBe('At least: Moderate risk');
    expect(behaviourSummary(r)).toContain('date not recorded');
  });
});

describe('C-SSRS classification engine — audit trail', () => {
  it('records a tier audit row', () => {
    const d = createBaseline();
    d.ideation.activeIdeationPlan = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.firedCriteria.some((f) => f.criterion === 'tier')).toBe(true);
  });

  it('evaluateCriteria fires only affirmative rows', () => {
    const d = createBaseline();
    d.ideation.wishToBeDead = 'yes';
    const fired = evaluateCriteria(d);
    expect(fired.some((f) => f.id === 'R-IDEATION-01')).toBe(true);
    expect(fired.some((f) => f.id === 'R-IDEATION-05')).toBe(false);
  });

  it('all rule IDs are unique', () => {
    const ids = cssrsRules.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('provides a management recommendation for every tier', () => {
    const d = createBaseline();
    d.ideation.activeIdeationPlan = 'yes';
    expect(calculateCssrsGrade(d).managementRecommendation.length).toBeGreaterThan(0);
  });
});

describe('C-SSRS flagged-issue detection', () => {
  it('raises the crisis-response flag for a high-risk screen', () => {
    const d = createBaseline();
    d.ideation.activeIdeationPlan = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.flaggedIssues.some((f) => f.id === 'F-CRISIS-RESPONSE-001')).toBe(true);
  });

  it('raises the active-plan-and-intent flag at ideation level 5', () => {
    const d = createBaseline();
    d.ideation.activeIdeationPlan = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.flaggedIssues.some((f) => f.id === 'F-ACTIVE-PLAN-INTENT-001')).toBe(true);
  });

  it('raises the recent-attempt flag for an actual attempt within 3 months', () => {
    const d = createBaseline();
    d.behaviour.actualAttempt = 'yes';
    d.behaviour.behaviourRecency = 'within-3-months';
    const r = calculateCssrsGrade(d);
    expect(r.flaggedIssues.some((f) => f.id === 'F-RECENT-ATTEMPT-001')).toBe(true);
  });

  it('raises the high-lethality flag', () => {
    const d = createBaseline();
    d.behaviour.actualAttempt = 'yes';
    d.behaviour.behaviourRecency = 'over-3-months';
    d.lethality.actualLethality = 4;
    const r = calculateCssrsGrade(d);
    expect(r.flaggedIssues.some((f) => f.id === 'F-HIGH-LETHALITY-001')).toBe(true);
  });

  it('raises the access-to-means flag', () => {
    const d = createBaseline();
    d.means.accessToLethalMeans = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.flaggedIssues.some((f) => f.id === 'F-ACCESS-TO-MEANS-001')).toBe(true);
  });

  it('raises the NSSI flag', () => {
    const d = createBaseline();
    d.behaviour.nonSuicidalSelfInjury = 'yes';
    const r = calculateCssrsGrade(d);
    expect(r.flaggedIssues.some((f) => f.id === 'F-NON-SUICIDAL-SELF-INJURY-001')).toBe(true);
  });

  it('raises the incomplete-assessment flag for a blank assessment', () => {
    const flags = detectFlaggedIssues(createDefaultAssessment(), {
      ideationLevel: null,
      suicidalBehaviourPresent: null,
      recentBehaviour: false,
      highLethality: false,
      riskTier: ''
    });
    expect(flags.some((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const d = createBaseline();
    d.ideation.activeIdeationPlan = 'yes'; // high flags
    d.behaviour.preparatoryActs = 'yes'; // medium flag
    const r = calculateCssrsGrade(d);
    const order: Record<string, number> = { high: 0, medium: 1, low: 2 };
    const priorities = r.flaggedIssues.map((f) => f.priority);
    const sorted = [...priorities].sort((a, b) => order[a] - order[b]);
    expect(priorities).toEqual(sorted);
  });
});
