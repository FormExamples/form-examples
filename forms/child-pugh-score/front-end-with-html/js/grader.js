import { albuminPoints, ascitesPoints, bilirubinPoints, childPughRules, classBand, coagulationPoints, encephalopathyPoints } from './rules.js';

// Child-Pugh grader. Pure functions: take an `AssessmentData` object, score the
// five parameters (each 1-3 points via the helpers in `rules.js`), sum the
// answered points into a total (5-15 when complete), and band the total into a
// class (A/B/C) with its survival and surgical-risk estimates.
//
// Grading algorithm (spec §4):
//   bilirubinPoint      = totalBilirubin < 34 ? 1 : <= 50 ? 2 : 3        // µmol/L
//   albuminPoint        = serumAlbumin   > 35 ? 1 : >= 28 ? 2 : 3        // g/L
//   coagulationPoint    = inr < 1.7 ? 1 : <= 2.3 ? 2 : 3 (INR preferred; PT fallback)
//   ascitesPoint        = none ? 1 : mild ? 2 : 3
//   encephalopathyPoint = none ? 1 : grade-1-2 ? 2 : 3
//   childPughScore      = sum of the five points (5..15), null until complete
//   childPughClass      = childPughScore <= 6 ? 'A' : <= 9 ? 'B' : 'C'
//
// A missing parameter counts 1, the least it can score. If that total is still
// Class A the class, score and prognosis are withheld ('' and null); Class B or C
// is shown as provisional, because more answers can only raise the total.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').ChildPughClass} ChildPughClass
 * @typedef {import('./types.js').SurgicalRisk} SurgicalRisk
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Evaluate the declarative rule table and collect the rows that fired (one per
 * answered parameter).
 * @param {AssessmentData} data
 * @returns {FiredRule[]}
 */
function evaluateRules(data) {
  /** @type {FiredRule[]} */
  const fired = [];
  for (const rule of childPughRules) {
    try {
      if (rule.evaluate(data)) {
        fired.push({
          id: rule.id,
          parameter: rule.parameter,
          points: rule.points,
          category: rule.category,
          description: rule.description
        });
      }
    } catch (e) {
      console.warn(`Child-Pugh rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Compute the full Child-Pugh grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ bilirubinPoint: 1|2|3|null, albuminPoint: 1|2|3|null,
 *             coagulationPoint: 1|2|3|null, ascitesPoint: 1|2|3|null,
 *             encephalopathyPoint: 1|2|3|null, childPughScore: number | null,
 *             minimumScore: number, provisional: boolean, childPughClass: ChildPughClass, oneYearSurvival: string,
 *             twoYearSurvival: string, surgicalRisk: SurgicalRisk,
 *             complete: boolean, firedRules: FiredRule[] }}
 */
function calculateChildPughGrade(data) {
  const bilirubinPoint = bilirubinPoints(data);
  const albuminPoint = albuminPoints(data);
  const coagulationPoint = coagulationPoints(data);
  const ascitesPoint = ascitesPoints(data);
  const encephalopathyPoint = encephalopathyPoints(data);

  const points = [
    bilirubinPoint,
    albuminPoint,
    coagulationPoint,
    ascitesPoint,
    encephalopathyPoint
  ];
  const complete = points.every((p) => p !== null);
  // Every parameter scores at least 1, so an unanswered one counts 1 here: the
  // least severe result still possible.
  const minimumScore = points.reduce((sum, p) => sum + (p || 1), 0);
  const band = classBand(minimumScore);
  const withheld = !complete && band.childPughClass === 'A';
  const provisional = !complete && !withheld;
  const childPughScore = complete ? minimumScore : null;
  // A survival figure is a point estimate for the class, so one for Class B would
  // reassure when the missing answers can still make it Class C.
  const survivalKnown = complete || band.childPughClass === 'C';
  const firedRules = evaluateRules(data);

  // Record the derived class decision as a `class` audit row, mirroring the
  // grade_rule table's `class` parameter.
  if (!withheld) {
    firedRules.push({
      id: `R-CLASS-${band.childPughClass}-01`,
      parameter: 'class',
      points: null,
      category: 'class-band',
      description:
        `Child-Pugh total ${complete ? '' : 'at least '}${minimumScore} → ` +
        `Class ${band.childPughClass}; ` +
        (survivalKnown
          ? `~1-year survival ${band.oneYearSurvival}, ` +
            `~2-year survival ${band.twoYearSurvival}; `
          : '') +
        `peri-operative risk ${band.surgicalRisk}`
    });
  }

  return {
    bilirubinPoint,
    albuminPoint,
    coagulationPoint,
    ascitesPoint,
    encephalopathyPoint,
    childPughScore,
    minimumScore,
    childPughClass: withheld ? '' : band.childPughClass,
    oneYearSurvival: survivalKnown ? band.oneYearSurvival : '',
    twoYearSurvival: survivalKnown ? band.twoYearSurvival : '',
    surgicalRisk: withheld ? '' : band.surgicalRisk,
    complete,
    provisional,
    firedRules
  };
}

export { evaluateRules, calculateChildPughGrade };
