// COPM (Canadian Occupational Performance Measure) scoring definitions and
// option lists. Mirrors the SvelteKit engine's `copm-rules.ts`.
//
// Performance and Satisfaction are each rated on a 1-10 scale:
//   1 = Not able to do it / Not satisfied at all
//   10 = Able to do it extremely well / Extremely satisfied
//
// Categories:
//   < 5  = Significant issues
//   5-7  = Moderate concerns
//   > 7  = Good performance / satisfaction

  const copmActivities = [
    { id: 'COPM-PERF-01', activityNumber: 1, domain: 'Performance',
      text: 'Activity 1 - Self-identified occupational performance problem' },
    { id: 'COPM-PERF-02', activityNumber: 2, domain: 'Performance',
      text: 'Activity 2 - Self-identified occupational performance problem' },
    { id: 'COPM-PERF-03', activityNumber: 3, domain: 'Performance',
      text: 'Activity 3 - Self-identified occupational performance problem' },
    { id: 'COPM-PERF-04', activityNumber: 4, domain: 'Performance',
      text: 'Activity 4 - Self-identified occupational performance problem' },
    { id: 'COPM-PERF-05', activityNumber: 5, domain: 'Performance',
      text: 'Activity 5 - Self-identified occupational performance problem' }
  ];

  const copmScoreOptions = [
    { value: 1, label: '1 - Not able to do it at all' },
    { value: 2, label: '2' },
    { value: 3, label: '3' },
    { value: 4, label: '4' },
    { value: 5, label: '5 - Moderate' },
    { value: 6, label: '6' },
    { value: 7, label: '7' },
    { value: 8, label: '8' },
    { value: 9, label: '9' },
    { value: 10, label: '10 - Able to do it extremely well' }
  ];

  const copmSatisfactionOptions = [
    { value: 1, label: '1 - Not satisfied at all' },
    { value: 2, label: '2' },
    { value: 3, label: '3' },
    { value: 4, label: '4' },
    { value: 5, label: '5 - Moderate' },
    { value: 6, label: '6' },
    { value: 7, label: '7' },
    { value: 8, label: '8' },
    { value: 9, label: '9' },
    { value: 10, label: '10 - Extremely satisfied' }
  ];

  const copmImportanceOptions = [
    { value: 1, label: '1 - Not important at all' },
    { value: 2, label: '2' },
    { value: 3, label: '3' },
    { value: 4, label: '4' },
    { value: 5, label: '5 - Moderate importance' },
    { value: 6, label: '6' },
    { value: 7, label: '7' },
    { value: 8, label: '8' },
    { value: 9, label: '9' },
    { value: 10, label: '10 - Extremely important' }
  ];

  const difficultyOptions = [
    { value: 'none', label: 'No difficulty' },
    { value: 'some', label: 'Some difficulty' },
    { value: 'significant', label: 'Significant difficulty' },
    { value: 'unable', label: 'Unable to perform' }
  ];

  
  

const activityKeys = ['activity1', 'activity2', 'activity3', 'activity4', 'activity5'];
const filled = (value) => value !== '' && value !== null && value !== undefined;

/**
 * For each of the five activities, whether the patient has listed it: it has a name, an
 * importance or a rating. COPM allows fewer than five problems, so a blank one is not missing.
 */
function listedActivities(data) {
  return activityKeys.map((key) => {
    const p = data.performanceRatings[key];
    const s = data.satisfactionRatings[key];
    return [p.name, p.importance, p.performanceScore, s.name, s.satisfactionScore].some(filled);
  });
}

/** Ratings that a listed activity still needs, as text. */
function missingRatings(data) {
  return listedActivities(data).flatMap((listed, i) => {
    if (!listed) return [];
    const missing = [];
    if (!filled(data.performanceRatings[activityKeys[i]].performanceScore)) {
      missing.push(`Activity ${i + 1} performance`);
    }
    if (!filled(data.satisfactionRatings[activityKeys[i]].satisfactionScore)) {
      missing.push(`Activity ${i + 1} satisfaction`);
    }
    return missing;
  });
}

export { listedActivities, missingRatings, copmActivities, copmScoreOptions, copmSatisfactionOptions, copmImportanceOptions, difficultyOptions };
