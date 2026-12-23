import type { ASRSRule } from './types';
import { countPartAShadedItems } from './utils';

/**
 * Declarative ASRS grading rules for ADHD assessment.
 * Each rule evaluates patient data and returns true if the condition is present.
 * Only the Part A rule decides the screening result; the others are findings
 * to weigh in the interview.
 */
export const asrsRules: ASRSRule[] = [
  // ─── PART A SCREENER RULES ──────────────────────────────────
  {
    id: 'ASRS-PA-001',
    domain: 'Part A Screener',
    description: 'Part A screener positive (4+ items in shaded range)',
    evaluate: (d) => {
      const a = d.asrsPartA;
      const count = countPartAShadedItems(
        a.focusDifficulty,
        a.organizationDifficulty,
        a.rememberingDifficulty,
        a.avoidingTasks,
        a.fidgeting,
        a.overlyActive
      );
      return count >= 4;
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
