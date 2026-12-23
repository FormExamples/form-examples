import { clavienDindoRuleByGrade, missingComplicationAnswer } from './clavien-dindo-rules.js';

// Clavien-Dindo grader. Pure functions: take an `AssessmentData` object,
// return the highest-graded complication observed (the patient's overall
// Clavien-Dindo grade), the count of complications, and the list of fired
// rules (one entry per complication actually graded).
//
// Rules (spec §3):
//   * The overall grade is the worst grade across all graded complications.
//   * With none graded, it is Grade 0 only when the answer to "Did any
//     complications occur?" is no. Otherwise it is '' (shown as Incomplete).
//   * While an answer or a grade is missing, a grade already reached is
//     provisional: the overall grade can only be that or worse.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').ClavienDindoGradeKey} ClavienDindoGradeKey
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/** Friendly label for a Clavien-Dindo grade key. */
function gradeLabel(grade) {
  const rule = clavienDindoRuleByGrade[grade];
  return rule ? rule.label : '';
}

/** Short label (Roman numeral) for a Clavien-Dindo grade key. */
function gradeShortLabel(grade) {
  const rule = clavienDindoRuleByGrade[grade];
  return rule ? rule.shortLabel : '';
}

/** The overall grade as shown: "At least" while it could still rise. */
function overallGradeText(grade, provisional) {
  if (!grade) return 'Incomplete';
  return `${provisional ? 'At least ' : ''}${gradeLabel(grade)}`;
}

/** CSS class hint for the overall grade badge. */
function gradeBadgeClass(grade) {
  switch (grade) {
    case 'grade-0':    return 'grade-0';
    case 'grade-i':    return 'grade-i';
    case 'grade-ii':   return 'grade-ii';
    case 'grade-iiia': return 'grade-iiia';
    case 'grade-iiib': return 'grade-iiib';
    case 'grade-iva':  return 'grade-iva';
    case 'grade-ivb':  return 'grade-ivb';
    case 'grade-v':    return 'grade-v';
    default: return '';
  }
}

/** Numeric ordering: grade-0 = 0, grade-i = 1, ..., grade-v = 7. */
function gradeOrder(grade) {
  const rule = clavienDindoRuleByGrade[grade];
  return rule ? rule.order : -1;
}

/**
 * Evaluate the recorded complications and produce the overall grade plus
 * a per-complication audit trail.
 *
 * @param {AssessmentData} data
 * @returns {{ overallGrade: ClavienDindoGradeKey, provisional: boolean, complicationCount: number, firedRules: FiredRule[] }}
 */
function calculateClavienDindo(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];
  const complications = data.complicationsAssessment.complications || [];
  let worstOrder = 0;
  /** @type {ClavienDindoGradeKey} */
  let worstGrade = 'grade-0';
  let graded = 0;

  for (let i = 0; i < complications.length; i++) {
    const c = complications[i];
    if (!c || !c.grade) continue;
    const order = gradeOrder(c.grade);
    if (order < 0) continue;
    graded++;
    firedRules.push({
      id: `CD-${i + 1}`,
      category: c.description ? c.description : '(complication not described)',
      description: clavienDindoRuleByGrade[c.grade]?.description ?? '',
      grade: c.grade
    });
    if (order > worstOrder) {
      worstOrder = order;
      worstGrade = c.grade;
    }
  }

  // Grade 0 needs the answer "no": an unanswered question is not "no complication".
  const incomplete = missingComplicationAnswer(data) !== '';
  const overallGrade = incomplete && worstGrade === 'grade-0' ? '' : worstGrade;

  return {
    overallGrade,
    provisional: incomplete && overallGrade !== '' && overallGrade !== 'grade-v',
    complicationCount: graded,
    firedRules
  };
}

export { gradeLabel, gradeShortLabel, overallGradeText, gradeBadgeClass, gradeOrder, calculateClavienDindo };
