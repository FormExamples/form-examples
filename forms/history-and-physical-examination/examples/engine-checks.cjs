'use strict';

const assert = require('node:assert/strict');

function toNested(s) {
  const pick = (names) => Object.fromEntries(names.map((n) => [n, s[n]]));
  return {
    encounter: pick(['clinicianName', 'clinicianRole', 'registrationNumber', 'clerkedAt', 'careSetting', 'admissionSource']),
    identification: pick(['patientIdentifier', 'ageBand', 'sex']),
    history: pick(['presentingComplaint', 'historyOfPresentingComplaint', 'pastMedicalSurgicalHistory', 'drugHistory', 'allergyStatus', 'allergyDetail', 'familyHistory', 'socialHistory', 'systemsReview']),
    vitals: pick(['temperature', 'heartRate', 'respiratoryRate', 'systolicBloodPressure', 'oxygenSaturation', 'consciousnessLevel']),
    examination: pick(['examCardiovascular', 'examRespiratory', 'examAbdominal', 'examNeurological', 'examOther', 'investigations']),
    assessment: pick(['impression', 'redFlagFindings', 'managementPlan', 'clinicalNote'])
  };
}

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'complete-cap-clerking');

  // Red-flag finding without a management plan raises F-RED-FLAG-NO-PLAN-001.
  // Also test anyVitalRecorded via consciousnessLevel alone when numeric vitals are null.
  const modified = structuredClone(state);
  modified.redFlagFindings = 'New confusion and hypoxia';
  modified.managementPlan = '';
  modified.temperature = null;
  modified.heartRate = null;
  modified.respiratoryRate = null;
  modified.systolicBloodPressure = null;
  modified.oxygenSaturation = null;
  modified.consciousnessLevel = 'alert';

  if (side === 'html') {
    const grade = engine.gradeCompleteness(modified);
    assert.ok(grade.satisfiedComponents.includes('vital-signs'));
    const flags = engine.detectFlaggedIssues(modified);
    assert.ok(flags.some((f) => f.id === 'F-RED-FLAG-NO-PLAN-001'));
  } else {
    const grade = engine.calculateHistoryAndPhysicalGrade(toNested(modified));
    assert.ok(grade.satisfiedComponents.includes('vital-signs'));
    assert.ok(grade.flags.some((f) => f.id === 'F-RED-FLAG-NO-PLAN-001'));
  }
};
