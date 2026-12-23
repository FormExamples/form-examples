import type { AssessmentData, ClavienDindoGradeKey, FiredRule, GradingResult } from './types';
import { clavienDindoRuleByGrade, missingComplicationAnswer } from './clavien-dindo-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { gradeOrder } from './utils';

/**
 * Pure function: evaluates the recorded complications and produces the overall
 * Clavien-Dindo grade (the worst single complication), a per-complication audit
 * trail, the additional safety flags, and a timestamp.
 *
 * Rules (spec §3):
 *   - The overall grade is the worst grade across all graded complications.
 *   - With none graded, it is Grade 0 only when the answer to "Did any
 *     complications occur?" is no. Otherwise it is '' (shown as Incomplete).
 *   - While an answer or a grade is missing, a grade already reached is
 *     provisional: the overall grade can only be that or worse.
 */
export function calculateClavienDindo(data: AssessmentData): GradingResult {
  const firedRules: FiredRule[] = [];
  const complications = data.complicationsAssessment.complications || [];
  let worstOrder = 0;
  let worstGrade: ClavienDindoGradeKey = 'grade-0';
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
    firedRules,
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}
