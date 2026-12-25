const assert = require('node:assert/strict');

// Exercise the public axis directly. The composite grader only derives major
// severity from a critical finding, which must always take precedence.
module.exports = ({ gradeFollowUp }, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-annual-health-check-complete');
  const urgent = gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(urgent.followUpUrgency, 'urgent');
  assert.equal(urgent.firedRules[0].ruleId, 'R-FU-URGENT-01');
  assert.equal(gradeFollowUp(state, 'critical', 'major').followUpUrgency, 'critical-alert');
};
