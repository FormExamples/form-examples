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

  const assess = engine.assess || engine.calculateMseGrade;
  assert.equal(typeof assess, 'function');

  // High-risk findings: homicidal intent, command hallucinations, recent self-harm, psychosis with risk,
  // delusions, cognitive impairment, lack of insight with risk, agitation, and partial completeness.
  {
    const s = clone((d) => {
      // Leave speech completely blank so status === 'partial'.
      d.speech = {
        speechRate: '',
        speechVolume: '',
        speechQuantity: '',
        speechFluency: '',
        speechNotes: ''
      };
      d.appearance.appearancePsychomotor = 'agitation';
      d.perception.hallucinationsPresent = 'auditory';
      d.perception.commandHallucinations = 'yes';
      d.thought.homicidalIdeation = 'intent';
      d.thought.selfHarmThoughts = 'recent-acts';
      d.thought.delusions = 'persecutory';
      d.cognition.orientation = 'global';
      d.insight.insightLevel = 'none';
    });
    const g = assess(s);
    assert.equal(g.status, 'partial');
    assert.equal(g.riskLevel, 'high');
    for (const id of [
      'F-HOMICIDAL-IDEATION-001',
      'F-COMMAND-HALLUCINATIONS-001',
      'F-SELF-HARM-RECENT-001',
      'F-PSYCHOSIS-WITH-RISK-001',
      'F-DELUSIONAL-CONTENT-001',
      'F-COGNITIVE-IMPAIRMENT-001',
      'F-LACK-OF-INSIGHT-WITH-RISK-001',
      'F-AGITATION-001',
      'F-INCOMPLETE-001'
    ]) {
      assert.ok(g.flags.some((f) => f.id === id), `expected ${id}`);
    }
  }

  // Passive suicidal ideation / thoughts of self-harm + treatment refusal + cognitiveImpression significant-concern.
  {
    const s = clone((d) => {
      d.thought.suicidalIdeation = 'passive';
      d.cognition.cognitiveImpression = 'significant-concern';
      d.insight.treatmentUnderstanding = 'refuses';
    });
    const g = assess(s);
    assert.ok(g.flags.some((f) => f.id === 'F-SELF-HARM-THOUGHTS-001'));
    assert.ok(g.flags.some((f) => f.id === 'F-COGNITIVE-IMPAIRMENT-001'));
    assert.ok(g.flags.some((f) => f.id === 'F-LACK-OF-INSIGHT-WITH-RISK-001'));
  }

  // Low mood without any ideation flag -> F-LOW-MOOD-001.
  {
    const s = clone((d) => {
      d.emotion.moodDescriptor = 'low';
      d.thought.suicidalIdeation = 'none';
      d.thought.homicidalIdeation = 'none';
      d.thought.selfHarmThoughts = 'none';
    });
    const g = assess(s);
    assert.ok(g.flags.some((f) => f.id === 'F-LOW-MOOD-001'));
  }
};
