'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Monocular vision with supervised adaptation, ocular visual field defect,
  // uncontrolled blepharospasm, and uncontrolled diplopia stable 6+ months.
  {
    const d = structuredClone(personas[0].state);
    d.visionInBothEyes.hasVisionInBothEyes = 'no';
    d.visionInBothEyes.adaptation = 'adapted-advised';
    d.fieldOfVision.hasProblem = 'yes';
    d.fieldOfVision.causedSolelyByEyeCondition = 'yes';
    d.blepharospasm.hasCondition = 'yes';
    d.blepharospasm.adequatelyControlled = 'no';
    d.doubleVision.hasCondition = 'yes';
    d.doubleVision.controlled = 'no';
    d.doubleVision.sameForSixMonthsOrMore = 'yes';
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('V1-FLAG-MONO-003'));
    assert.ok(ids.has('V1-FLAG-VF-002'));
    assert.ok(ids.has('V1-FLAG-BLEPH-001'));
    assert.ok(ids.has('V1-FLAG-DV-001'));
  }

  // Controlled blepharospasm with treatment and controlled diplopia.
  {
    const d = structuredClone(personas[0].state);
    d.blepharospasm.hasCondition = 'yes';
    d.blepharospasm.adequatelyControlled = 'yes';
    d.blepharospasm.hasHadTreatment = 'yes';
    d.doubleVision.hasCondition = 'yes';
    d.doubleVision.controlled = 'yes';
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('V1-FLAG-BLEPH-003'));
    assert.ok(ids.has('V1-FLAG-DV-003'));
  }
};
