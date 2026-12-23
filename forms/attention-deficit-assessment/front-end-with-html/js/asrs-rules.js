import { countPartAShadedItems } from './types.js';

// ASRS (Adult ADHD Self-Report Scale v1.1) rule definitions.
//
// Each rule evaluates the assessment data and returns true when its
// pattern of responses is present. The grader collects every rule that
// fires; the report shows the rule id, domain and description. Only the
// Part A rule decides the screening result; the others are findings to
// weigh in the interview.

const asrsRules = [
  // ─── Part A screener ─────────────────────────────────────
  {
    id: 'ASRS-PA-001',
    domain: 'Part A Screener',
    description: 'Part A screener positive (4+ items in shaded range)',
    evaluate: (d) => {
      const a = d.asrsPartA;
      return countPartAShadedItems(
        a.focusDifficulty, a.organizationDifficulty, a.rememberingDifficulty,
        a.avoidingTasks, a.fidgeting, a.overlyActive
      ) >= 4;
    }
  },

  // ─── Childhood onset ─────────────────────────────────────
  {
    id: 'ASRS-CH-001',
    domain: 'Childhood History',
    description: 'Childhood symptoms confirmed with onset before age 12',
    evaluate: (d) =>
      d.childhoodHistory.childhoodSymptoms === 'yes' &&
      d.childhoodHistory.onsetBeforeAge12 === 'yes'
  },
  {
    id: 'ASRS-CH-002',
    domain: 'Childhood History',
    description: 'Childhood symptoms present but onset age uncertain',
    evaluate: (d) =>
      d.childhoodHistory.childhoodSymptoms === 'yes' &&
      d.childhoodHistory.onsetBeforeAge12 !== 'yes'
  },

  // ─── Functional impact ───────────────────────────────────
  {
    id: 'ASRS-FI-001',
    domain: 'Functional Impact',
    description: 'Severe functional impairment in 2+ domains',
    evaluate: (d) => {
      const severeCount = [
        d.functionalImpact.workAcademicImpact,
        d.functionalImpact.relationshipImpact,
        d.functionalImpact.dailyLivingImpact,
        d.functionalImpact.financialManagementImpact,
        d.functionalImpact.timeManagementImpact
      ].filter((v) => v === 'severe').length;
      return severeCount >= 2;
    }
  },
  {
    id: 'ASRS-FI-002',
    domain: 'Functional Impact',
    description: 'Moderate functional impairment in 2+ domains',
    evaluate: (d) => {
      const moderateOrSevere = [
        d.functionalImpact.workAcademicImpact,
        d.functionalImpact.relationshipImpact,
        d.functionalImpact.dailyLivingImpact,
        d.functionalImpact.financialManagementImpact,
        d.functionalImpact.timeManagementImpact
      ].filter((v) => v === 'moderate' || v === 'severe').length;
      return moderateOrSevere >= 2;
    }
  }
];

export { asrsRules };
