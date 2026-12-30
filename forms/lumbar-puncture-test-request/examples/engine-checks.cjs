'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const routine = personas.find((p) => p.name === 'routine-suspected-ms-cleared-complete');
  assert.ok(routine, 'expected routine persona');

  const clone = (mut) => {
    const s = structuredClone(routine.state);
    mut(s);
    return s;
  };

  // Plausible intent (cns-infection + therapeutic) -> may-be-appropriate (5) + emergency triage.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.procedure.primaryIndication = 'cns-infection';
        d.procedure.procedureIntent = 'therapeutic';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.triageTier, 'emergency');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-CNS-INFECTION-PLAUSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-TRIAGE-CNS-INFECTION'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.procedure.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch intent (suspected-subarachnoid-haemorrhage + therapeutic) -> usually-not-appropriate (3) + SAH emergency.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.procedure.primaryIndication = 'suspected-subarachnoid-haemorrhage';
        d.procedure.procedureIntent = 'therapeutic';
      })
    );
    assert.equal(g.appropriatenessScore, 3);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.triageTier, 'emergency');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-SUBARACHNOID-HAEMORRHAGE-MISMATCH'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-TRIAGE-SUSPECTED-SAH'));
  }

  // Unspecified indication -> R-APPROP-UNSPECIFIED + F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.procedure.primaryIndication = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // Local infection + platelets <40 + raised ICP with ctHeadStatus='not-required' + reducedConsciousness.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.bleeding.localSkinInfection = true;
        d.bleeding.plateletCount = 30;
        d.neuroSafety.reducedConsciousness = true;
        d.neuroSafety.ctHeadStatus = 'not-required';
      })
    );
    assert.equal(g.contraindicationBand, 'contraindicated');
    assert.equal(g.recommendation, 'reject');
    assert.equal(g.triageTier, 'urgent');
    const ruleIds = new Set(g.firedRules.map((r) => r.ruleId));
    assert.ok(ruleIds.has('R-SAFETY-LOCAL-INFECTION'));
    assert.ok(ruleIds.has('R-SAFETY-PLATELETS-LOW'));
    assert.ok(ruleIds.has('R-SAFETY-RAISED-ICP-NO-IMAGING'));
    assert.ok(ruleIds.has('R-TRIAGE-REDUCED-CONSCIOUSNESS'));
    const flagIds = new Set(g.flags.map((f) => f.flagId));
    assert.ok(flagIds.has('F-LOCAL-INFECTION-001'));
    assert.ok(flagIds.has('F-THROMBOCYTOPENIA-001'));
    assert.equal(g.flags.find((f) => f.flagId === 'F-THROMBOCYTOPENIA-001')?.priority, 'high');
    assert.ok(flagIds.has('F-RAISED-ICP-NEEDS-IMAGING-001'));
  }

  // Borderline platelets (40-49) + high INR (>1.5) + bleeding disorder + antiplatelet with named agent.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.bleeding.plateletCount = 45;
        d.bleeding.inr = 2.1;
        d.bleeding.bleedingDisorder = true;
        d.bleeding.takingAntiplatelet = true;
        d.bleeding.antiplateletAgent = 'Clopidogrel';
      })
    );
    assert.equal(g.contraindicationBand, 'caution');
    assert.equal(g.provisional, false);
    assert.equal(g.recommendation, 'query-referrer');
    const ruleIds = new Set(g.firedRules.map((r) => r.ruleId));
    assert.ok(ruleIds.has('R-SAFETY-PLATELETS-BORDERLINE'));
    assert.ok(ruleIds.has('R-SAFETY-INR-HIGH'));
    assert.ok(ruleIds.has('R-SAFETY-BLEEDING-DISORDER'));
    assert.ok(ruleIds.has('R-SAFETY-ANTIPLATELET'));
    assert.equal(g.flags.find((f) => f.flagId === 'F-THROMBOCYTOPENIA-001')?.priority, 'medium');
    assert.ok(g.flags.some((f) => f.flagId === 'F-COAGULOPATHY-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-HIGH-BLEEDING-RISK-ANTICOAG-002'));
  }

  // Conditional omissions: takingAnticoagulant without agent / takingAntiplatelet without agent -> provisional caution + F-UNANSWERED-001.
  for (const mut of [
    (d) => {
      d.bleeding.takingAnticoagulant = true;
      d.bleeding.anticoagulantAgent = '';
    },
    (d) => {
      d.bleeding.takingAntiplatelet = true;
      d.bleeding.antiplateletAgent = '';
    }
  ]) {
    const g = engine.calculateGrade(clone(mut));
    assert.equal(g.contraindicationBand, 'caution');
    assert.equal(g.provisional, true);
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }

  // Negative INR / negative platelet count -> withheld ok band + F-UNANSWERED-001.
  for (const mut of [
    (d) => {
      d.bleeding.inr = -1;
    },
    (d) => {
      d.bleeding.plateletCount = -10;
    }
  ]) {
    const g = engine.calculateGrade(clone(mut));
    assert.equal(g.contraindicationBand, '');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }

  // Missing mandatory Axis C field (e.g. clinicalQuestion) -> completeness < 100 -> query-referrer.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.procedure.clinicalQuestion = '';
      })
    );
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-QUESTION-001'));
  }
};
