'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const low = personas.find((p) => p.name === 'near-miss-wrong-patient');
  assert.ok(low, 'expected near-miss persona');

  const clone = (mut) => {
    const s = structuredClone(low.state);
    mut(s);
    return s;
  };

  // Exercise all uncovered high/medium flags and critical/high outcomes.
  {
    const g = engine.calculateErrorGrade(
      clone((d) => {
        d.incidentDetails.staffingLevel = 'understaffed';
        d.errorClassification.whoSeverity = 'critical';
        d.errorClassification.nccMerpCategory = 'I';
        d.errorClassification.preventability = 'clearly-preventable';
        d.errorClassification.recurrenceLikelihood = 'very-likely';
        d.contributingFactors.handoverFailure = 'yes';
        d.patientOutcome.harmReachedPatient = 'yes';
        d.patientOutcome.harmLevel = 'death';
        d.patientOutcome.permanentDisability = 'yes';
        d.patientOutcome.patientDied = 'yes';
        d.rootCauseAnalysis.similarIncidents = 'yes';
        d.rootCauseAnalysis.rcaConducted = 'pending';
        d.reportingFollowup.safeguardingReferral = 'yes';
        d.reportingFollowup.reportedToCoroner = 'yes';
      })
    );
    assert.equal(g.overallRisk, 'critical');
    const ids = new Set(g.additionalFlags.map((f) => f.id));
    for (const id of [
      'FLAG-DEATH-001',
      'FLAG-CRITICAL-001',
      'FLAG-MERP-HIGH-001',
      'FLAG-DISABILITY-001',
      'FLAG-PREVENT-001',
      'FLAG-RECUR-001',
      'FLAG-SIMILAR-001',
      'FLAG-HANDOVER-001',
      'FLAG-STAFF-001',
      'FLAG-SAFEGUARD-001',
      'FLAG-CORONER-001',
      'FLAG-RCA-001'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }

  // Conditional omissions: when harmReachedPatient === 'yes' and dutyOfCandourApplies === 'yes',
  // clearing harmLevel or dutyOfCandourCompleted raises FLAG-INCOMPLETE-001 and withholds low.
  {
    const g = engine.calculateErrorGrade(
      clone((d) => {
        d.patientOutcome.harmReachedPatient = 'yes';
        d.patientOutcome.harmLevel = '';
        d.patientInvolvement.dutyOfCandourApplies = 'yes';
        d.patientInvolvement.dutyOfCandourCompleted = '';
      })
    );
    assert.equal(g.overallRisk, '');
    const inc = g.additionalFlags.find((f) => f.id === 'FLAG-INCOMPLETE-001');
    assert.ok(inc && inc.message.includes('harm level') && inc.message.includes('duty of candour completion'));
  }

  // Leaving 3 contributing factors blank while <3 are present withholds low.
  {
    const g = engine.calculateErrorGrade(
      clone((d) => {
        d.contributingFactors.staffFatigue = '';
        d.contributingFactors.inadequateTraining = '';
        d.contributingFactors.workloadPressure = '';
      })
    );
    assert.equal(g.overallRisk, '');
    assert.ok(g.additionalFlags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
};
