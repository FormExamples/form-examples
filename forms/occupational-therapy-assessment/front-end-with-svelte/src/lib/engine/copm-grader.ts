import type { AssessmentData, FiredRule, GradingResult } from './types';
import { copmActivities, listedActivities } from './copm-rules';
import { copmPerformanceCategory } from './utils';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * One scale's mean and category. While a listed activity is unrated there is no mean: it is
 * counted as 10, the best rating, and the category shown is the least severe still possible.
 */
function gradeScale(
  total: number,
  rated: number,
  listed: number
): { score: number | null; category: string } {
  if (listed === 0) return { score: null, category: 'Incomplete' };
  const mean = Math.round(((total + 10 * (listed - rated)) / listed) * 10) / 10;
  const category = copmPerformanceCategory(mean);
  if (rated === listed) return { score: mean, category };
  if (category === 'Good performance') return { score: null, category: 'Incomplete' };
  return {
    score: null,
    category: category === 'Moderate concerns' ? 'At least moderate concerns' : category
  };
}

/**
 * Pure function: calculates the COPM scores from patient assessment data.
 * Returns the average performance score (1-10), average satisfaction score (1-10),
 * their category labels, and fired rules for each activity that contributed.
 *
 * COPM Scoring:
 *   Average Performance Score (1-10):
 *     < 5  = Significant issues
 *     5-7  = Moderate concerns
 *     > 7  = Good performance
 *
 *   Average Satisfaction Score (1-10):
 *     < 5  = Significant issues
 *     5-7  = Moderate concerns
 *     > 7  = Good satisfaction
 */
export function calculateCOPM(data: AssessmentData): {
  performanceScore: number | null;
  satisfactionScore: number | null;
  performanceCategoryLabel: string;
  satisfactionCategoryLabel: string;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  const perf = data.performanceRatings;
  const sat = data.satisfactionRatings;

  const performanceScores: (number | null)[] = [
    perf.activity1.performanceScore,
    perf.activity2.performanceScore,
    perf.activity3.performanceScore,
    perf.activity4.performanceScore,
    perf.activity5.performanceScore
  ];

  const satisfactionScores: (number | null)[] = [
    sat.activity1.satisfactionScore,
    sat.activity2.satisfactionScore,
    sat.activity3.satisfactionScore,
    sat.activity4.satisfactionScore,
    sat.activity5.satisfactionScore
  ];

  let perfTotal = 0;
  let perfCount = 0;

  for (let i = 0; i < performanceScores.length; i++) {
    const score = performanceScores[i];
    if (score !== null) {
      const activity = copmActivities[i];
      const activityName = [
        perf.activity1.name,
        perf.activity2.name,
        perf.activity3.name,
        perf.activity4.name,
        perf.activity5.name
      ][i];
      firedRules.push({
        id: activity.id,
        domain: 'Performance',
        description: activityName || activity.text,
        score
      });
      perfTotal += score;
      perfCount++;
    }
  }

  let satTotal = 0;
  let satCount = 0;

  for (let i = 0; i < satisfactionScores.length; i++) {
    const score = satisfactionScores[i];
    if (score !== null) {
      const activityName = [
        sat.activity1.name,
        sat.activity2.name,
        sat.activity3.name,
        sat.activity4.name,
        sat.activity5.name
      ][i];
      firedRules.push({
        id: `COPM-SAT-0${i + 1}`,
        domain: 'Satisfaction',
        description: activityName || `Activity ${i + 1} satisfaction`,
        score
      });
      satTotal += score;
      satCount++;
    }
  }

  const listed = listedActivities(data).filter(Boolean).length;
  const performance = gradeScale(perfTotal, perfCount, listed);
  const satisfaction = gradeScale(satTotal, satCount, listed);

  return {
    performanceScore: performance.score,
    satisfactionScore: satisfaction.score,
    performanceCategoryLabel: performance.category,
    satisfactionCategoryLabel: satisfaction.category,
    firedRules
  };
}

/**
 * Full grading entry point: runs the COPM score calculation plus the
 * additional-flag detection and stamps the result, producing the complete
 * `GradingResult` consumed by the wizard, report, and dashboard.
 */
export function gradeAssessment(data: AssessmentData): GradingResult {
  const {
    performanceScore,
    satisfactionScore,
    performanceCategoryLabel,
    satisfactionCategoryLabel,
    firedRules
  } = calculateCOPM(data);
  return {
    performanceScore,
    satisfactionScore,
    performanceCategory: performanceCategoryLabel,
    satisfactionCategory: satisfactionCategoryLabel,
    firedRules,
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}
