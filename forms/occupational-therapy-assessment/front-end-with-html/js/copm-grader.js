import { copmActivities as activities, listedActivities } from './copm-rules.js';
import { copmPerformanceCategory } from './types.js';

// COPM (Canadian Occupational Performance Measure) grader.
// Pure functions: calculate average performance and satisfaction scores
// (1-10) and their category labels from patient assessment data.
//
// COPM Scoring:
//   Average Performance Score (1-10):
//     < 5  = Significant issues
//     5-7  = Moderate concerns
//     > 7  = Good performance
//   Average Satisfaction Score (1-10):
//     < 5  = Significant issues
//     5-7  = Moderate concerns
//     > 7  = Good satisfaction

  

/**
 * One scale's mean and category. While a listed activity is unrated there is no mean: it is
 * counted as 10, the best rating, and the category shown is the least severe still possible.
 */
function gradeScale(
  total,
  rated,
  listed
) {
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
   * @param {object} data Assessment data
   * @returns {{performanceScore: number | null, satisfactionScore: number | null,
   *           performanceCategoryLabel: string, satisfactionCategoryLabel: string,
   *           firedRules: object[]}}
   */
  function calculateCOPM(data) {
    const firedRules = [];
    const perf = data.performanceRatings;
    const sat = data.satisfactionRatings;

    const performanceScores = [
      perf.activity1.performanceScore,
      perf.activity2.performanceScore,
      perf.activity3.performanceScore,
      perf.activity4.performanceScore,
      perf.activity5.performanceScore
    ];

    const satisfactionScores = [
      sat.activity1.satisfactionScore,
      sat.activity2.satisfactionScore,
      sat.activity3.satisfactionScore,
      sat.activity4.satisfactionScore,
      sat.activity5.satisfactionScore
    ];

    const perfNames = [
      perf.activity1.name, perf.activity2.name, perf.activity3.name,
      perf.activity4.name, perf.activity5.name
    ];
    const satNames = [
      sat.activity1.name, sat.activity2.name, sat.activity3.name,
      sat.activity4.name, sat.activity5.name
    ];

    

    let perfTotal = 0;
    let perfCount = 0;
    for (let i = 0; i < performanceScores.length; i++) {
      const score = performanceScores[i];
      if (score !== null && score !== undefined && score !== '') {
        const numScore = Number(score);
        firedRules.push({
          id: activities[i].id,
          domain: 'Performance',
          description: perfNames[i] || activities[i].text,
          score: numScore
        });
        perfTotal += numScore;
        perfCount++;
      }
    }

    let satTotal = 0;
    let satCount = 0;
    for (let i = 0; i < satisfactionScores.length; i++) {
      const score = satisfactionScores[i];
      if (score !== null && score !== undefined && score !== '') {
        const numScore = Number(score);
        firedRules.push({
          id: `COPM-SAT-0${i + 1}`,
          domain: 'Satisfaction',
          description: satNames[i] || `Activity ${i + 1} satisfaction`,
          score: numScore
        });
        satTotal += numScore;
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

  
  

export { calculateCOPM };
