'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'no-risk');
  const check = flagCases(engine.detectAdditionalFlags, state);

  // Wound alerts.
  check({ woundAssessment: { woundPresent: 'yes', woundStage: 'stage-iv' } }, 'critical:WOUND-001');
  check({ woundAssessment: { woundPresent: 'yes', woundStage: 'unstageable' } }, 'critical:WOUND-001');
  check({ woundAssessment: { woundPresent: 'yes', woundStage: 'stage-iii' } }, 'high:WOUND-002');
  check({ woundAssessment: { woundPresent: 'yes', woundStage: 'deep-tissue-injury' } }, 'high:WOUND-003');
  check({ woundAssessment: { woundPresent: 'yes', tissueType: 'necrotic' } }, 'high:WOUND-004');
  check({ woundAssessment: { woundPresent: 'yes', infectionSigns: 'yes' } }, 'critical:WOUND-005');
  check({ woundAssessment: { woundPresent: 'yes', woundOdour: 'foul' } }, 'high:WOUND-006');
  check({ woundAssessment: { woundPresent: 'yes', exudateAmount: 'heavy' } }, 'medium:WOUND-007');
  check({ woundAssessment: { woundPresent: 'yes', woundLength: 6, woundWidth: 5 } }, 'high:WOUND-008');

  // Skin inspection alerts.
  check({ skinInspection: { integrity: 'breakdown' } }, 'high:SKIN-001');
  check({ skinInspection: { turgor: 'tenting' } }, 'medium:SKIN-002');
  check({ skinInspection: { colour: 'jaundiced' } }, 'high:SKIN-003');
  check({ skinInspection: { colour: 'cyanotic' } }, 'critical:SKIN-004');
  check({ skinInspection: { lesionTypes: ['ulcer'] } }, 'medium:SKIN-005');
  check({ skinInspection: { lesionTypes: ['suspicious-pigmented'] } }, 'high:SKIN-006');

  // Hair, scalp, nail alerts.
  check({ hairScalpExamination: { alopecia: 'yes', alopeciaPattern: 'patchy' } }, 'low:HAIR-001');
  check({ hairScalpExamination: { scalpFindings: ['lice'] } }, 'medium:HAIR-002');
  check({ nailExamination: { nailFindings: ['clubbing'] } }, 'medium:NAIL-001');
  check({ nailExamination: { nailFindings: ['koilonychia'] } }, 'low:NAIL-002');
  check({ nailExamination: { nailCapillaryRefill: 'sluggish' } }, 'high:NAIL-003');

  // Presenting concern, documentation, and care-plan alerts.
  check({ presentingSkinConcern: { bleeding: 'yes' } }, 'high:CONCERN-001');
  check({ presentingSkinConcern: { discharge: 'yes' } }, 'medium:CONCERN-002');
  check({ presentingSkinConcern: { painScore: 8 } }, 'high:CONCERN-003');
  check({ photographyDocumentation: { photosTaken: 'yes', consentObtained: 'no' } }, 'critical:DOC-001');
  check({ clinicalImpressionCarePlan: { referralRequired: 'yes', referralDetails: '' } }, 'medium:PLAN-001');

  if (side === 'html') {
    for (const [level, label, css] of [
      ['very-high-risk', 'Very High Risk', 'risk-very-high'],
      ['high-risk', 'High Risk', 'risk-high'],
      ['moderate-risk', 'Moderate Risk', 'risk-moderate'],
      ['mild-risk', 'Mild Risk', 'risk-mild'],
      ['no-risk', 'No Risk', 'risk-no'],
      ['', 'Incomplete', '']
    ]) {
      assert.equal(engine.riskLevelLabel(level), label);
      assert.equal(engine.riskLevelClass(level), css);
    }
    assert.equal(engine.riskLevelLabel('high-risk', true), 'At least High Risk');
    assert.equal(engine.bradenScoreText(18, 18), '18 / 23');
    assert.equal(engine.bradenScoreText(null, 18), 'At most 18 / 23');
    assert.equal(engine.bradenScoreText(null, 23), 'Incomplete');
  }
};
