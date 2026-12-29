'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas, stack) => {
  const { state: balanced } = personas.find((p) => p.name === 'balanced');
  const isSvelte = stack === 'svelte' || !engine.gradeFluidBalance;
  const gradeFn = isSvelte ? engine.calculateGrade : engine.gradeFluidBalance;
  const detectFn = isSvelte ? null : engine.detectFlaggedIssues;

  function toEngineState(s) {
    if (!isSvelte || !Array.isArray(s.entries)) return s;
    const { entries, ...rest } = s;
    const side = (d) => entries.filter((e) => e.direction === d).map(({ direction, ...e }) => e);
    return { ...rest, intake: side('intake'), output: side('output') };
  }

  function run(mut) {
    const s = structuredClone(balanced);
    mut(s);
    const input = toEngineState(s);
    const grade = gradeFn(input);
    const flags = detectFn ? detectFn(input, grade) : grade.flaggedIssues;
    return { grade, flags };
  }

  function setEntries(s, intakeList, outputList) {
    s.entries = [
      ...intakeList.map((e) => ({ ...e, direction: 'intake' })),
      ...outputList.map((e) => ({ ...e, direction: 'output' }))
    ];
  }

  // Fallback spanHours when chartPeriodHours is null (with same-timestamp tie-break)
  {
    const { grade } = run((s) => {
      s.context.chartPeriodHours = null;
      setEntries(
        s,
        [
          { entryAt: '2026-09-03T08:00', category: 'oral', description: 'Water', volumeMl: 500 },
          { entryAt: '2026-09-03T20:00', category: 'iv', description: 'Saline', volumeMl: 500 }
        ],
        [
          { entryAt: '2026-09-03T08:00', category: 'urine', description: 'Void', volumeMl: 450 },
          { entryAt: '2026-09-03T20:00', category: 'urine', description: 'Void', volumeMl: 450 }
        ]
      );
    });
    assert.equal(grade.hoursObserved, 12);
    assert.equal(grade.fluidStatus, 'balanced');
  }

  // No charting period and <2 timestamps -> hoursObserved 0 + F-INCOMPLETE-PERIOD-001
  {
    const { grade, flags } = run((s) => {
      s.context.chartPeriodHours = null;
      setEntries(
        s,
        [{ entryAt: '', category: 'oral', description: 'Water', volumeMl: 200 }],
        [{ entryAt: '', category: 'urine', description: 'Void', volumeMl: 200 }]
      );
    });
    assert.equal(grade.hoursObserved, 0);
    assert.equal(grade.fluidStatus, '');
    assert.ok(flags.some((f) => f.id === 'F-INCOMPLETE-PERIOD-001'));
  }

  // Anuria (rate < 0.05 mL/kg/h and absolute < 100 mL over >= 12 h)
  {
    const { grade, flags } = run((s) => {
      s.patient.weightKg = 70;
      s.context.chartPeriodHours = 24;
      setEntries(
        s,
        [{ entryAt: '2026-09-03T08:00', category: 'iv', description: 'Saline', volumeMl: 500 }],
        [{ entryAt: '2026-09-03T20:00', category: 'urine', description: 'Void', volumeMl: 40 }]
      );
    });
    assert.equal(grade.fluidStatus, 'oliguria');
    assert.ok(flags.some((f) => f.id === 'F-ANURIA-001'));
    assert.ok(flags.some((f) => f.id === 'F-OLIGURIA-001'));
  }

  // No entries -> F-INCOMPLETE-NO-ENTRIES-001
  {
    const { grade, flags } = run((s) => {
      setEntries(s, [], []);
    });
    assert.equal(grade.fluidStatus, '');
    assert.ok(flags.some((f) => f.id === 'F-INCOMPLETE-NO-ENTRIES-001'));
  }

  // Intake only (no output) over 4 h -> balanced withheld + F-INCOMPLETE-SIDE-001
  {
    const { grade, flags } = run((s) => {
      s.context.chartPeriodHours = 4;
      setEntries(
        s,
        [{ entryAt: '2026-09-03T08:00', category: 'oral', description: 'Water', volumeMl: 100 }],
        []
      );
    });
    assert.equal(grade.fluidStatus, '');
    assert.ok(flags.some((f) => f.id === 'F-INCOMPLETE-SIDE-001'));
  }

  // Negative volume treated as unrecorded -> F-INCOMPLETE-MISSING-VOLUME-001, balanced withheld
  {
    const { grade, flags } = run((s) => {
      setEntries(
        s,
        [
          { entryAt: '2026-09-03T08:00', category: 'oral', description: 'Water', volumeMl: 500 },
          { entryAt: '2026-09-03T12:00', category: 'oral', description: 'Bad', volumeMl: -50 }
        ],
        [{ entryAt: '2026-09-03T20:00', category: 'urine', description: 'Void', volumeMl: 900 }]
      );
    });
    assert.equal(grade.fluidStatus, '');
    assert.ok(flags.some((f) => f.id === 'F-INCOMPLETE-MISSING-VOLUME-001'));
  }
};
