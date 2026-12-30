'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const routine = personas[0];
  assert.ok(routine, 'expected baseline persona');

  const clone = (mut) => {
    const s = structuredClone(routine.state);
    mut(s);
    return s;
  };

  const clearMarkers = (d) => {
    for (const k of Object.keys(d.markers)) d.markers[k] = false;
  };

  // Unspecified indication (with a marker selected) -> R-APPROP-INDICATION-UNSPECIFIED + F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearMarkers(d);
        d.markers.psa = true;
        d.context.primaryIndication = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-INDICATION-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-PSA-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearMarkers(d);
        d.markers.psa = true;
        d.context.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-PSA-OTHER'));
  }

  // Partial mismatch (PSA matched + CEA mismatched for suspected-malignancy) -> may-be-appropriate (5) + F-MARKER-INDICATION-MISMATCH-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearMarkers(d);
        d.markers.psa = true;
        d.markers.carcinoembryonicAntigenCea = true;
        d.context.primaryIndication = 'suspected-malignancy';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-CARCINOEMBRYONICANTIGENCEA-MISMATCH'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MARKER-INDICATION-MISMATCH-001'));
  }

  // Full mismatch (CEA only for suspected-malignancy) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearMarkers(d);
        d.markers.carcinoembryonicAntigenCea = true;
        d.context.primaryIndication = 'suspected-malignancy';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.flags.some((f) => f.flagId === 'F-MARKER-INDICATION-MISMATCH-001'));
  }

  // Monitoring indication without previous baseline value/date -> caution + R-INTERP-NO-BASELINE.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearMarkers(d);
        d.markers.carcinoembryonicAntigenCea = true;
        d.context.primaryIndication = 'cancer-monitoring';
        d.context.previousMarkerValue = null;
        d.context.previousMarkerDate = '';
      })
    );
    assert.equal(g.interpretationBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-INTERP-NO-BASELINE'));
  }

  // Exercise appropriatenessBand and indicationLabel helpers.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
  if (typeof engine.indicationLabel === 'function') {
    assert.equal(engine.indicationLabel('other'), 'Other');
  }
};
