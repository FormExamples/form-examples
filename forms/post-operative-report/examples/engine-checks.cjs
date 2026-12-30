'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // Exercise HTML helper functions when exported.
  if (typeof engine.gradeBadgeClass === 'function') {
    for (const key of [
      'grade-0', 'grade-i', 'grade-ii', 'grade-iiia', 'grade-iiib',
      'grade-iva', 'grade-ivb', 'grade-v', ''
    ]) {
      assert.equal(engine.gradeBadgeClass(key), key);
      assert.equal(typeof engine.gradeLabel(key), 'string');
      assert.equal(typeof engine.gradeShortLabel(key), 'string');
    }
    assert.equal(engine.overallGradeText('', false), 'Incomplete');
    assert.match(engine.overallGradeText('grade-ii', true), /^At least /);
    assert.ok(!engine.overallGradeText('grade-ii', false).startsWith('At least '));
  }

  // Exercise missed flag branches: Grade V, conversion to open, difficult airway,
  // significant blood loss (500-1499), hypertension, bradycardia, pyrexia,
  // unresponsive, HDU disposition, and missing post-op plan fields.
  {
    const s = clone((d) => {
      d.complicationsAssessment.complicationsOccurred = 'yes';
      d.complicationsAssessment.complications = [
        { grade: 'grade-v', description: 'Post-operative fatal arrest' }
      ];
      d.intraoperativeFindings.conversionToOpen = 'yes';
      d.intraoperativeFindings.conversionReason = 'Dense adhesions';
      d.anaesthesiaSummary.difficultIntubation = 'yes';
      d.bloodLossFluidBalance.estimatedBloodLossMl = 750;
      d.immediatePostopStatus.systolicBp = 188;
      d.immediatePostopStatus.heartRate = 44;
      d.immediatePostopStatus.temperature = 38.9;
      d.immediatePostopStatus.painScore = 8;
      d.immediatePostopStatus.consciousLevel = 'unresponsive';
      d.immediatePostopStatus.disposition = 'hdu';
      d.postopPlanInstructions.thromboprophylaxis = '';
      d.postopPlanInstructions.analgesiaPlan = '';
      d.postopPlanInstructions.followUpPlan = '';
    });

    const g = engine.calculateClavienDindo(s);
    assert.equal(g.overallGrade, 'grade-v');
    const flags = engine.detectAdditionalFlags(s);
    for (const id of [
      'FLAG-CD-V',
      'FLAG-CONVERSION',
      'FLAG-AIRWAY',
      'FLAG-BLOOD-SIGNIFICANT',
      'FLAG-VITAL-HYPERTENSION',
      'FLAG-VITAL-BRADY',
      'FLAG-VITAL-PYREXIA',
      'FLAG-PAIN-SEVERE',
      'FLAG-CONSC-UNRESP',
      'FLAG-DISP-HDU',
      'FLAG-PLAN-VTE',
      'FLAG-PLAN-ANALGESIA',
      'FLAG-PLAN-FOLLOWUP'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }
};
