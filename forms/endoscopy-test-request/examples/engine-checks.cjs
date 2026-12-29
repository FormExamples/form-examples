'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: base } = personas.find(
    (p) => p.name === 'routine-dyspepsia-ogd-low-risk-complete'
  );

  function run(mut) {
    const s = structuredClone(base);
    mut(s);
    return engine.calculateGrade(s);
  }

  // Axis A: plausible, other, mismatch, unspecified
  {
    const g = run((s) => {
      s.request.primaryIndication = 'dysphagia';
      s.request.requestedProcedure = 'eus';
    });
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.recommendation, 'accept');
  }
  {
    const g = run((s) => {
      s.request.primaryIndication = 'other';
      s.request.requestedProcedure = 'ogd';
    });
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
  }
  {
    const g = run((s) => {
      s.request.primaryIndication = 'dyspepsia';
      s.request.requestedProcedure = 'colonoscopy';
    });
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.recommendation, 'query-referrer');
  }
  {
    const g = run((s) => {
      s.request.primaryIndication = '';
    });
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-REQUEST-001'));
  }

  // Axis B: blank urgency withheld vs escalated by 2WW / emergency
  {
    const g = run((s) => {
      s.triage.urgency = '';
    });
    assert.equal(g.triageTier, '');
    assert.equal(g.targetTimeframe, '');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-URGENCY-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-REQUEST-001'));
  }
  {
    const g = run((s) => {
      s.triage.urgency = '';
      s.redFlags.redFlagDysphagia = true;
    });
    assert.equal(g.triageTier, 'two-week-wait');
    assert.equal(g.twoWeekWaitEligible, true);
    assert.equal(g.recommendation, 'query-referrer');
  }
  {
    const g = run((s) => {
      s.redFlags.redFlagAgeOver55 = true;
      s.redFlags.redFlagWeightLoss = true;
    });
    assert.equal(g.triageTier, 'two-week-wait');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-URGENCY-2WW-AGE-WEIGHT-LOSS'));
  }
  {
    const g = run((s) => {
      s.redFlags.redFlagAbdominalMass = true;
    });
    assert.equal(g.triageTier, 'two-week-wait');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-URGENCY-2WW-ABDOMINAL-MASS'));
  }
  {
    const g = run((s) => {
      s.request.requestedProcedure = 'colonoscopy';
      s.request.primaryIndication = 'rectal-bleeding';
      s.redFlags.fitResultUgG = 10;
      s.infectionPrep.fitForBowelPrep = true;
    });
    assert.equal(g.triageTier, 'two-week-wait');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-URGENCY-2WW-POSITIVE-FIT'));
  }

  // Axis C: lower-GI missing FIT + unfit for bowel prep + infection precautions
  {
    const g = run((s) => {
      s.request.requestedProcedure = 'colonoscopy';
      s.request.primaryIndication = 'rectal-bleeding';
      s.redFlags.fitResultUgG = null;
      s.infectionPrep.fitForBowelPrep = false;
      s.infectionPrep.vcjdRisk = true;
      s.infectionPrep.cpeCarriage = true;
      s.infectionPrep.mrsa = true;
      s.infectionPrep.bloodBorneVirus = true;
    });
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-FIT-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNFIT-FOR-PREP-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INFECTION-PRECAUTION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-REQUEST-001'));
  }

  // Axis D: bleeding & comorbidity points, warfarin, low-risk anticoag, antiplatelet, ASA III/IV
  {
    const g = run((s) => {
      s.redFlags.haemoglobinGL = 115;
      s.redFlags.redFlagAnaemia = true;
      s.comorbidities.chronicKidneyDisease = true;
      s.comorbidities.cardiacNyhaClass = 'III';
      s.comorbidities.asaGrade = 'III';
    });
    assert.equal(g.bleedingPoints, 8);
    assert.equal(g.comorbidityPoints, 5);
    assert.equal(g.riskBand, 'high');
  }
  {
    const g = run((s) => {
      s.redFlags.haemoglobinGL = 125;
      s.comorbidities.chronicKidneyDisease = true;
    });
    assert.equal(g.bleedingPoints, 3);
    assert.equal(g.comorbidityPoints, 2);
    assert.equal(g.riskBand, 'moderate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-RISK-POINTS-MODERATE'));
  }
  {
    const g = run((s) => {
      s.request.requestedProcedure = 'eus';
      s.request.primaryIndication = 'suspected-malignancy';
      s.medication.takingAnticoagulant = true;
      s.medication.anticoagulantAgent = 'warfarin';
    });
    assert.equal(g.riskBand, 'high');
    assert.ok(g.anticoagulantAction.includes('Warfarin'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-HIGH-BLEEDING-RISK-ANTICOAG-001'));
  }
  {
    const g = run((s) => {
      s.medication.takingAnticoagulant = true;
      s.medication.anticoagulantAgent = 'apixaban';
    });
    assert.equal(g.riskBand, 'moderate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-RISK-ANTICOAG-LOW-PROCEDURE'));
  }
  {
    const g = run((s) => {
      s.request.requestedProcedure = 'eus';
      s.request.primaryIndication = 'suspected-malignancy';
      s.medication.takingAntiplatelet = true;
      s.medication.antiplateletAgent = 'clopidogrel';
    });
    assert.equal(g.riskBand, 'moderate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-RISK-ANTIPLATELET'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-HIGH-BLEEDING-RISK-ANTICOAG-001'));
  }
  {
    const g = run((s) => {
      s.comorbidities.asaGrade = 'IV';
    });
    assert.equal(g.riskBand, 'high');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-RISK-ASA-HIGH'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-ASA-IV-001'));
  }

  // Unanswered conditional safety fields
  {
    const g = run((s) => {
      s.redFlags.redFlagAnaemia = true;
      s.redFlags.haemoglobinGL = null;
    });
    assert.equal(g.riskBand, '');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }
  {
    const g = run((s) => {
      s.medication.takingAnticoagulant = true;
      s.medication.anticoagulantAgent = '';
    });
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.anticoagulantAction.startsWith('Not assessed'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }
  {
    const g = run((s) => {
      s.medication.takingAntiplatelet = true;
      s.medication.antiplateletAgent = '';
    });
    assert.equal(g.riskBand, '');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }
};
