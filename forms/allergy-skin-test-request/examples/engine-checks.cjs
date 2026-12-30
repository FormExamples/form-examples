'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const routine = personas[0];
  assert.ok(routine, 'expected routine persona');

  const clone = (mut) => {
    const s = structuredClone(routine.state);
    mut(s);
    return s;
  };

  // Plausible indication x testType -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = 'rhinitis-asthma';
        d.test.testType = 'intradermal-test';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-RHINITIS-ASTHMA-PLAUSIBLE'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch (contact-dermatitis + skin-prick-test) -> usually-not-appropriate (2) + query-referrer.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = 'contact-dermatitis';
        d.test.testType = 'skin-prick-test';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-CONTACT-DERMATITIS-MISMATCH'));
  }

  // No allergen panel selected -> R-APPROP-NO-ALLERGEN-SELECTED drops score to 2 + F-NO-ALLERGEN-SELECTED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.test.allergenAeroallergens = false;
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-NO-ALLERGEN-SELECTED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-NO-ALLERGEN-SELECTED-001'));
  }

  // Unspecified indication + missing clinical details -> R-APPROP-UNSPECIFIED + missing flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = '';
        d.indication.clinicalDetails = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-DETAILS-001'));
  }

  // Antihistamines on non-skin test (specific-ige-blood) -> caution + R-VALIDITY-ANTIHISTAMINES-NOTE + F-ANTIHISTAMINES-NOTE-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.test.testType = 'specific-ige-blood';
        d.safety.onAntihistamines = true;
      })
    );
    assert.equal(g.validitySafetyBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-VALIDITY-ANTIHISTAMINES-NOTE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-ANTIHISTAMINES-NOTE-001'));
  }

  // Active skin disease on skin test + beta-blocker without prior anaphylaxis -> caution + both rules and flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.safety.currentSkinDisease = true;
        d.safety.onBetaBlocker = true;
        d.safety.previousAnaphylaxis = false;
      })
    );
    assert.equal(g.validitySafetyBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-VALIDITY-ACTIVE-SKIN-DISEASE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-VALIDITY-BETA-BLOCKER'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-ACTIVE-SKIN-DISEASE-001'));
    assert.equal(g.flags.find((f) => f.flagId === 'F-BETA-BLOCKER-CAUTION-001')?.priority, 'medium');
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }

  // Selected allergen panel categories helper.
  if (typeof engine.selectedPanelCategories === 'function') {
    assert.deepEqual(engine.selectedPanelCategories(undefined), []);
    assert.deepEqual(
      engine.selectedPanelCategories({
        testType: 'skin-prick-test',
        allergenAeroallergens: true,
        allergenFood: true,
        allergenDrug: true,
        allergenVenom: true,
        allergenLatex: true,
        allergenContact: true
      }),
      ['aeroallergens', 'food', 'drug', 'venom', 'latex', 'contact']
    );
  }
};
