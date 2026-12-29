'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: mild } = personas.find((p) => p.name === 'minimal-mild');

  function run(mut) {
    const s = structuredClone(mild);
    mut(s);
    const grade = engine.calculateEndoGrade(s);
    const flags = engine.detectAdditionalFlags(s);
    return { grade, flags };
  }

  // ASRM stages I-IV at surgery (deriveASRMStage switch cases)
  for (const [roman, num, sev] of [
    ['I', 1, 'mild'],
    ['II', 2, 'moderate'],
    ['III', 3, 'severe'],
    ['IV', 4, 'critical']
  ]) {
    const { grade } = run((s) => {
      s.surgicalHistory.asrmStageAtSurgery = roman;
    });
    assert.equal(grade.asrmStage, num, `ASRM ${roman} stage`);
    assert.equal(grade.overallSeverity, sev, `ASRM ${roman} severity`);
  }

  // Urinary obstruction critical rule + FLAG-URIN-001
  {
    const { grade, flags } = run((s) => {
      s.urinarySymptoms.hasUrinarySymptoms = 'yes';
      s.urinarySymptoms.urinaryObstructionSymptoms = 'yes';
    });
    assert.equal(grade.overallSeverity, 'critical');
    assert.ok(flags.some((f) => f.id === 'FLAG-URIN-001' && f.priority === 'high'));
  }

  // Combined pill effectiveness required when tried
  {
    const { grade, flags } = run((s) => {
      s.previousTreatments.combinedPillTried = 'yes';
      s.previousTreatments.combinedPillEffective = '';
    });
    assert.equal(grade.overallSeverity, '');
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
  {
    const { grade } = run((s) => {
      s.previousTreatments.combinedPillTried = 'yes';
      s.previousTreatments.combinedPillEffective = 'ineffective';
      s.previousTreatments.progesteroneTried = 'yes';
    });
    assert.equal(grade.overallSeverity, 'moderate');
    assert.ok(grade.firedRules.some((r) => r.id === 'TX-002'));
  }

  // Absent cycles skips period pain/flow/days off
  {
    const { grade, flags } = run((s) => {
      s.menstrualHistory.cycleRegularity = 'absent';
      s.menstrualHistory.dysmenorrhoeaSeverity = '';
      s.menstrualHistory.flowHeaviness = '';
      s.menstrualHistory.daysOffWorkPerCycle = null;
    });
    assert.equal(grade.overallSeverity, 'mild');
    assert.equal(flags.length, 0);
  }

  // Urinary dysuria required when urinary symptoms are not explicitly 'no'
  {
    const { grade, flags } = run((s) => {
      s.urinarySymptoms.hasUrinarySymptoms = 'yes';
      s.urinarySymptoms.dysuria = '';
    });
    assert.equal(grade.overallSeverity, '');
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }

  // EHP-30 mean boundaries: 50 -> mild, 51 -> moderate, 75 -> moderate, 76 -> severe
  for (const [val, sev] of [
    [50, 'mild'],
    [51, 'moderate'],
    [75, 'moderate'],
    [76, 'severe']
  ]) {
    const { grade } = run((s) => {
      s.qualityOfLife.painDomainScore = val;
      s.qualityOfLife.controlPowerlessnessScore = val;
      s.qualityOfLife.emotionalWellbeingScore = val;
      s.qualityOfLife.socialSupportScore = val;
      s.qualityOfLife.selfImageScore = val;
    });
    assert.equal(grade.ehp30Score, val);
    assert.equal(grade.overallSeverity, sev, `EHP-30 ${val}`);
  }

  // Pelvic pain VAS boundaries: 4 -> mild, 5 -> moderate, 7 -> moderate, 8 -> critical
  for (const [vas, sev] of [
    [4, 'mild'],
    [5, 'moderate'],
    [7, 'moderate'],
    [8, 'critical']
  ]) {
    const { grade } = run((s) => {
      s.painAssessment.hasPelvicPain = 'yes';
      s.painAssessment.pelvicPainSeverity = vas;
      s.painAssessment.pelvicPainTiming = 'cyclical';
    });
    assert.equal(grade.overallSeverity, sev, `VAS ${vas}`);
  }

  // AMH boundary: 5.3 -> severe + FLAG-FERT-002, 5.4 -> mild
  {
    const { grade, flags } = run((s) => {
      s.fertilityAssessment.amhLevel = 5.3;
    });
    assert.equal(grade.overallSeverity, 'severe');
    assert.ok(flags.some((f) => f.id === 'FLAG-FERT-002'));
  }
  {
    const { grade, flags } = run((s) => {
      s.fertilityAssessment.amhLevel = 5.4;
    });
    assert.equal(grade.overallSeverity, 'mild');
    assert.ok(!flags.some((f) => f.id === 'FLAG-FERT-002'));
  }
};
