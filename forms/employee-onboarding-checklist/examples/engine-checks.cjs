'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'complete-low-risk');
  function grade(changes) {
    const data = structuredClone(state);
    for (const [sec, fields] of Object.entries(changes)) {
      Object.assign(data[sec], fields);
    }
    return {
      grade: engine.calculateOnboardingGrade(data),
      flags: engine.detectAdditionalFlags(data)
    };
  }
  const hasFlag = (flags, id) => flags.find((f) => f.id === 'FLAG-' + id);

  // Every required field cleared individually withholds 'complete' and 'low' risk.
  const required = {
    preEmploymentChecks: ['dbsCheckStatus', 'rightToWorkVerified', 'referencesReceived', 'referencesRequired', 'referencesSatisfactory', 'identityVerified'],
    occupationalHealth: ['ohClearanceReceived', 'fitToWork', 'immunisationStatus'],
    mandatoryTraining: ['fireSafetyCompleted', 'manualHandlingCompleted', 'infectionControlCompleted', 'safeguardingAdultsCompleted', 'safeguardingChildrenCompleted', 'informationGovernanceCompleted', 'basicLifeSupportCompleted', 'equalityDiversityCompleted', 'healthSafetyCompleted'],
    professionalRegistration: ['registrationRequired', 'registrationVerified'],
    itSystemsAccess: ['emailAccountCreated', 'networkLoginCreated', 'clinicalSystemAccess'],
    uniformIDBadge: ['idBadgeIssued', 'accessCardIssued'],
    inductionProgramme: ['corporateInductionCompleted', 'localInductionCompleted'],
    probationSupervision: ['objectivesSet'],
    signOffCompliance: ['confidentialityAgreementSigned', 'gdprTrainingCompleted', 'managerSignedOff']
  };
  for (const [sec, keys] of Object.entries(required)) {
    for (const key of keys) {
      const blank = typeof state[sec][key] === 'number' ? null : '';
      const { grade: g, flags } = grade({ [sec]: { [key]: blank } });
      assert.equal(g.completionStatus, 'mostly-complete', `${sec}.${key}`);
      assert.equal(g.overallRisk, '', `${sec}.${key}`);
      assert.equal(hasFlag(flags, 'INCOMPLETE-001').priority, 'medium', `${sec}.${key}`);
    }
  }

  // Non-clinical role (registrationRequired: 'no') with all 27 items complete is complete + low risk.
  const nonClinical = grade({
    professionalRegistration: { registrationRequired: 'no', registrationVerified: '' }
  });
  assert.equal(nonClinical.grade.completionStatus, 'complete');
  assert.equal(nonClinical.grade.overallRisk, 'low');
  assert.equal(nonClinical.grade.itemsTotal, 27);
  assert.equal(nonClinical.flags.length, 0);

  // All flag branches (pre-employment, OH, registration, training, ID, sign-off).
  const rtwNo = grade({ preEmploymentChecks: { rightToWorkVerified: 'no' } });
  assert.equal(rtwNo.grade.overallRisk, 'critical');
  assert.equal(hasFlag(rtwNo.flags, 'RTW-001').priority, 'high');

  const rtwPast = grade({ preEmploymentChecks: { rightToWorkExpiryDate: '2020-01-01' } });
  assert.equal(hasFlag(rtwPast.flags, 'RTW-002').priority, 'high');
  const soonDate = new Date(Date.now() + 30 * 86400e3).toISOString().slice(0, 10);
  const rtwSoon = grade({ preEmploymentChecks: { rightToWorkExpiryDate: soonDate } });
  assert.equal(hasFlag(rtwSoon.flags, 'RTW-002').priority, 'medium');

  const ohAll = grade({
    occupationalHealth: {
      ohClearanceReceived: 'no',
      fitToWork: 'no',
      ohRestrictions: 'yes',
      ohRestrictionDetails: '',
      immunisationStatus: 'incomplete'
    }
  });
  assert.equal(ohAll.grade.overallRisk, 'critical');
  assert.equal(hasFlag(ohAll.flags, 'OH-001').priority, 'high');
  assert.equal(hasFlag(ohAll.flags, 'OH-002').priority, 'high');
  assert.equal(hasFlag(ohAll.flags, 'OH-003').priority, 'medium');

  const regIssues = grade({
    professionalRegistration: {
      registrationVerified: 'no',
      regulatoryBody: '',
      registrationExpiryDate: '2026-01-01',
      registrationConditions: 'yes',
      registrationConditionDetails: ''
    }
  });
  assert.equal(regIssues.grade.overallRisk, 'critical');
  assert.equal(hasFlag(regIssues.flags, 'REG-001').priority, 'high');
  assert.equal(hasFlag(regIssues.flags, 'REG-002').priority, 'high');
  assert.equal(hasFlag(regIssues.flags, 'REG-003').priority, 'medium');

  const trOne = grade({ mandatoryTraining: { fireSafetyCompleted: 'no' } });
  assert.equal(hasFlag(trOne.flags, 'TR-001').priority, 'medium');
  const trThree = grade({
    mandatoryTraining: {
      fireSafetyCompleted: 'no',
      infectionControlCompleted: 'no',
      safeguardingAdultsCompleted: 'no',
      safeguardingChildrenCompleted: 'no',
      basicLifeSupportCompleted: 'no',
      informationGovernanceCompleted: 'no',
      manualHandlingCompleted: 'no'
    }
  });
  assert.equal(hasFlag(trThree.flags, 'TR-001').priority, 'high');

  const idAndSignOff = grade({
    uniformIDBadge: { idBadgeIssued: 'no', accessCardIssued: 'no' },
    itSystemsAccess: { emailAccountCreated: 'no', clinicalSystemAccess: 'no', nhsSmartcardIssued: 'no' },
    inductionProgramme: { corporateInductionCompleted: 'no', localInductionCompleted: 'no' },
    signOffCompliance: { confidentialityAgreementSigned: 'no', gdprTrainingCompleted: 'no', managerSignedOff: 'no' }
  });
  assert.equal(hasFlag(idAndSignOff.flags, 'UID-001').priority, 'medium');
  assert.equal(hasFlag(idAndSignOff.flags, 'SO-001').priority, 'medium');
  assert.equal(hasFlag(idAndSignOff.flags, 'SO-002').priority, 'medium');
};
