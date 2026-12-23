import { categoryFor, openQuestions, selectRows } from './mec-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';

const methods = ['coc', 'pop', 'implant', 'injection', 'iud', 'ius'];
const restrictive = [4, 3, 2];

/**
 * The UK MEC category of each method: the highest that any answer gives it.
 *
 * An unanswered question that could still raise a method's category leaves that
 * method unfinished. UK MEC 1 is then withheld; a higher category is shown as the
 * least it can be.
 */
function calculateMECGrade(data) {
  const selected = selectRows(data);
  const open = openQuestions(data);

  // One fired rule for each category that a row gives, with the methods it applies to.
  const firedRules = selected.flatMap((row) =>
    restrictive
      .map((mecCategory) => ({
        id: `MEC-${row.code}-${mecCategory}`,
        category: row.category,
        description: row.description,
        mecCategory,
        affectedMethods: methods.filter((method) => categoryFor(row, method) === mecCategory)
      }))
      .filter((rule) => rule.affectedMethods.length > 0)
  );

  const methodMEC = {};
  const methodStatus = {};
  let highest = 1;
  for (const method of methods) {
    const category = Math.max(1, ...selected.map((row) => categoryFor(row, method)));
    const couldRise = open.some((q) => q.rows.some((row) => categoryFor(row, method) > category));
    if (category > highest) highest = category;
    methodMEC[method] = couldRise && category === 1 ? null : category;
    methodStatus[method] = !couldRise ? 'final' : category === 1 ? 'incomplete' : 'at-least';
  }
  const unfinished = methods.some((method) => methodStatus[method] !== 'final');

  return {
    methodMEC,
    methodStatus,
    // Low risk would be reassuring, so it waits for every method.
    overallRisk: unfinished && highest === 1 ? '' : riskLevel(highest),
    provisional: unfinished && highest > 1 && highest < 4,
    missingItems: open.map((q) => q.label),
    firedRules,
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}

/** This form's own summary word for the highest category of any method. */
function riskLevel(highest) {
  if (highest === 4) return 'critical';
  if (highest === 3) return 'high';
  if (highest === 2) return 'moderate';
  return 'low';
}

export { calculateMECGrade };
