'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // Clear circulation interventions so poor perfusion triggers FLAG-POOR-PERFUSION,
  // and exercise DOA without timeOfDeath, AVPU=P, moderate GCS (10), stridor, cyanosis,
  // respiratory distress, low SBP, fever, penetrating trauma, pedestrian/cyclist hit,
  // admitWard='ot', LWBS, and circulation notes rule branch.
  {
    const s = clone((d) => {
      d.chiefComplaintAndVitals.deadOnArrival = true;
      d.chiefComplaintAndVitals.timeOfDeath = '';
      d.chiefComplaintAndVitals.initialVitals.bpSystolic = 82;
      d.chiefComplaintAndVitals.initialVitals.tempC = 39.4;
      d.disability.avpu = 'P';
      d.disability.gcsTotal = 10;
      d.highRiskSigns.redStridor = true;
      d.highRiskSigns.redCyanosis = true;
      d.highRiskSigns.redRespiratoryDistress = true;
      d.highRiskSigns.redPoorPerfusion = true;
      d.highRiskSigns.traumaAllPenetrating = true;
      d.highRiskSigns.rtPedestrianOrCyclistHit = true;

      for (const k of Object.keys(d.circulation)) {
        if (typeof d.circulation[k] === 'boolean') d.circulation[k] = false;
        else if (typeof d.circulation[k] === 'number') d.circulation[k] = null;
        else if (typeof d.circulation[k] === 'string') d.circulation[k] = '';
      }
      d.circulation.notes = 'Monitoring peripheral pulses';

      d.disposition.disposition = 'admit';
      d.disposition.admitWard = 'ot';
      d.disposition.leftWithoutBeingSeen = true;
    });
    const v = engine.validateEuTrauma(s);
    assert.ok(v);

    const flags = engine.detectFlaggedIssues(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-DOA-NO-TIME',
      'FLAG-DOA',
      'FLAG-AVPU-P',
      'FLAG-GCS-MOD',
      'FLAG-STRIDOR',
      'FLAG-CYANOSIS',
      'FLAG-RESP-DISTRESS',
      'FLAG-POOR-PERFUSION',
      'FLAG-VIT-SBP-LOW',
      'FLAG-VIT-TEMP',
      'FLAG-PENETRATING',
      'FLAG-PED-CYCLIST',
      'FLAG-LWBS'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }

    if (typeof engine.gradeEuTrauma === 'function') {
      const gr = engine.gradeEuTrauma(s);
      assert.ok(gr && Array.isArray(gr.flags) && gr.flags.length >= 13);
    }
  }

  // Died with diedCause recorded -> exercises truthy hasText(diedCause) branch.
  {
    const s = clone((d) => {
      d.disposition.disposition = 'died';
      d.disposition.diedCause = 'Haemorrhagic shock';
    });
    const flags = engine.detectFlaggedIssues(s);
    assert.ok(flags.some((f) => f.message.includes('Haemorrhagic shock')));
  }
};
