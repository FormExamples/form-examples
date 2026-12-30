'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'minimal-severity');
  const check = flagCases(engine.detectAdditionalFlags, state);

  check({ redFlagsSocial: { familyGICancer: 'yes', familyCancerDetails: 'Colon cancer in father' } }, 'medium:FAMCA-001');
  check({ currentMedications: { nsaids: 'yes', nsaidDetails: 'Ibuprofen daily' } }, 'medium:NSAID-001');
  check({ previousGIHistory: { ibd: 'yes', ibdType: 'ulcerative-colitis' } }, 'medium:IBD-001');
  check({ previousGIHistory: { ibd: 'yes', ibdType: '' } }, 'medium:IBD-001');
  check({ previousGIHistory: { giCancer: 'yes', giCancerDetails: 'Resected 2021' } }, 'high:GICA-001');
  check({ liverPancreas: { hepatitisExposure: 'yes', hepatitisDetails: 'Hep B' } }, 'medium:HEP-001');
  check({ liverPancreas: { paleStools: 'yes', darkUrine: 'yes' } }, 'high:OBSTR-001');
  check({
    allergiesDiet: {
      drugAllergies: [{ allergen: 'Penicillin', reaction: 'Anaphylaxis', severity: 'severe' }]
    }
  }, 'high:ALLERGY-0', 'medium:ALLERGY-COUNT');
  check({ currentMedications: { biologics: 'yes', biologicDetails: 'Infliximab' } }, 'medium:BIOLOGIC-001');
  check({ liverPancreas: { alcoholIntake: 'heavy' } }, 'medium:ALCOHOL-001');
  check({ upperGISymptoms: { vomiting: 'yes', vomitingDetails: 'Daily post-prandial' } }, 'medium:VOMIT-001');

  // Verify ulcerative colitis message variant explicitly.
  const uc = structuredClone(state);
  uc.previousGIHistory.ibd = 'yes';
  uc.previousGIHistory.ibdType = 'ulcerative-colitis';
  assert.match(engine.detectAdditionalFlags(uc)[0].message, /ulcerative colitis/);
};
