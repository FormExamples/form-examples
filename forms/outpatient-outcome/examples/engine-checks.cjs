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

  // Exercise HTML date helpers when exported.
  if (typeof engine.calculateAge === 'function') {
    assert.equal(engine.calculateAge(''), null);
    assert.equal(engine.calculateAge('not-a-date'), null);
    assert.ok(typeof engine.calculateAge('1980-01-01') === 'number');
    assert.ok(typeof engine.calculateAge('1980-12-31') === 'number');
  }
  if (typeof engine.calcWaitDays === 'function') {
    assert.equal(engine.calcWaitDays('', '2026-03-19'), null);
    assert.equal(engine.calcWaitDays('bad', '2026-03-19'), null);
    assert.equal(engine.calcWaitDays('2026-03-01', '2026-03-19'), 18);
  }

  // Clinical unchanged (C), PROM single-instrument worsened (D) + unchanged EQ-5D dims & VAS,
  // PREM neither (C), Operational patient_cancelled (D).
  {
    const s = clone((d) => {
      d.clinicalOutcome.outcomeClassification = 'unchanged';
      d.promEq5d5l.afterMobility = d.promEq5d5l.beforeMobility;
      d.promEq5d5l.afterVas = d.promEq5d5l.beforeVas;
      d.promGrc.globalRatingOfChange = -2;
      d.premFft.fftResponse = 'neither';
      d.operationalEfficiency.nhsAttendanceOutcome = 'patient_cancelled';
    });
    const g = engine.gradeOOCG(s);
    assert.equal(g.clinicalGrade, 'C');
    assert.equal(g.promGrade, 'D');
    assert.equal(g.premGrade, 'C');
    assert.equal(g.operationalGrade, 'D');
  }

  // Clinical died (E), PROM 2 improved + 1 missing (B), PREM unlikely (D), Operational patient_dna (E).
  {
    const s = clone((d) => {
      d.clinicalOutcome.outcomeClassification = 'died';
      d.promPromis.item3PhysicalHealth = null;
      d.promPromis.item1GeneralHealth = null;
      d.premFft.fftResponse = 'unlikely';
      d.operationalEfficiency.nhsAttendanceOutcome = 'patient_dna';
    });
    const g = engine.gradeOOCG(s);
    assert.equal(g.clinicalGrade, 'E');
    assert.equal(g.promGrade, 'B');
    assert.equal(g.premGrade, 'D');
    assert.equal(g.operationalGrade, 'E');
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-CLIN-002'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-PREM-001'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-OPS-001'));
  }

  // Clinical blank (''), PROM all stable (C), PREM extremely_unlikely (E), Operational provider_cancelled (E).
  {
    const s = clone((d) => {
      d.clinicalOutcome.outcomeClassification = '';
      d.promEq5d5l = {
        beforeMobility: 2, beforeSelfCare: 2, beforeUsualActivities: 2,
        beforePainDiscomfort: 2, beforeAnxietyDepression: 2, beforeVas: 70,
        afterMobility: 2, afterSelfCare: 2, afterUsualActivities: 2,
        afterPainDiscomfort: 2, afterAnxietyDepression: 2, afterVas: 70
      };
      d.promGrc.globalRatingOfChange = 0;
      d.promPromis.item1GeneralHealth = 3;
      d.promPromis.item2QualityOfLife = 3;
      d.promPromis.item3PhysicalHealth = 3;
      d.promPromis.item4MentalHealth = 3;
      d.promPromis.item5Satisfaction = 3;
      d.promPromis.item6FatigueFrequency = 3;
      d.promPromis.item7EmotionalProblems = 3;
      d.promPromis.item8SocialActivities = 3;
      d.promPromis.item9Pain = 5;
      d.promPromis.item10EverydayActivities = 3;
      d.premFft.fftResponse = 'extremely_unlikely';
      d.operationalEfficiency.nhsAttendanceOutcome = 'provider_cancelled';
    });
    const g = engine.gradeOOCG(s);
    assert.equal(g.clinicalGrade, '');
    assert.equal(g.promGrade, 'C');
    assert.equal(g.premGrade, 'E');
    assert.equal(g.operationalGrade, 'E');
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-PREM-002'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-OPS-002'));
  }

  // All PROMs missing (''), PREM dont_know (''), Operational attended without wait time (B).
  {
    const s = clone((d) => {
      d.promEq5d5l = {
        beforeMobility: null, beforeSelfCare: null, beforeUsualActivities: null,
        beforePainDiscomfort: null, beforeAnxietyDepression: null, beforeVas: null,
        afterMobility: null, afterSelfCare: null, afterUsualActivities: null,
        afterPainDiscomfort: null, afterAnxietyDepression: null, afterVas: null
      };
      d.promGrc.globalRatingOfChange = null;
      d.promPromis.item3PhysicalHealth = null;
      d.promPromis.item1GeneralHealth = null;
      d.premFft.fftResponse = 'dont_know';
      d.operationalEfficiency.nhsAttendanceOutcome = 'attended_discharged';
      d.operationalEfficiency.waitTimeDays = null;
    });
    const g = engine.gradeOOCG(s);
    assert.equal(g.promGrade, '');
    assert.equal(g.premGrade, '');
    assert.equal(g.operationalGrade, 'B');
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-DQ-001'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-DQ-002'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-DQ-003' && f.message.includes("Don't Know")));
  }

  // Blank PREM & blank Operational -> FLAG-DQ-003 (not recorded) & FLAG-DQ-004; plus unknown attendance code fallback.
  {
    const s = clone((d) => {
      d.premFft.fftResponse = '';
      d.operationalEfficiency.nhsAttendanceOutcome = '';
    });
    const g = engine.gradeOOCG(s);
    assert.equal(g.operationalGrade, '');
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-DQ-003' && f.message.includes('not recorded')));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-DQ-004'));

    const s2 = clone((d) => {
      d.clinicalOutcome.outcomeClassification = 'improved';
      d.operationalEfficiency.nhsAttendanceOutcome = 'unknown_code';
    });
    const g2 = engine.gradeOOCG(s2);
    assert.equal(g2.clinicalGrade, 'B');
    assert.equal(g2.operationalGrade, '');
  }
};
