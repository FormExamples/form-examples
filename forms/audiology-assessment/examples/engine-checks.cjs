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

  // Severe word recognition (<50%), ABG (>10), severe THI (>56), vestibular rules, HHIE (>42), and all flags.
  {
    const s = clone((d) => {
      d.chiefComplaint.onset = 'sudden';
      d.audiometricResults.pureToneAverageRight = 60;
      d.audiometricResults.pureToneAverageLeft = 20;
      d.audiometricResults.wordRecognitionScoreRight = 40;
      d.audiometricResults.wordRecognitionScoreLeft = 45;
      d.audiometricResults.airBoneGapRight = 15;
      d.audiometricResults.airBoneGapLeft = 15;
      d.tinnitusAssessment.presence = 'yes';
      d.tinnitusAssessment.character = 'pulsatile';
      d.tinnitusAssessment.tinnitusHandicapInventoryScore = 60;
      d.vestibularSymptoms.vertigo = 'yes';
      d.vestibularSymptoms.dixHallpike = 'yes';
      d.vestibularSymptoms.fallsHistory = 'yes';
      d.vestibularSymptoms.balanceProblems = 'yes';
      d.medicalHistory.ototoxicMedications = 'yes';
      d.medicalHistory.acousticNeuroma = 'yes';
      d.medicalHistory.menieres = 'yes';
      d.medicalHistory.autoimmune = 'yes';
      d.otoscopicFindings.dischargeRight = 'yes';
      d.otoscopicFindings.tympanicMembraneRight = 'perforated';
      d.otoscopicFindings.tympanicMembraneLeft = 'retracted';
      d.otoscopicFindings.earWaxRight = 'yes';
      d.otoscopicFindings.previousSurgery = 'yes';
      d.hearingHistory.occupationalNoise = 'yes';
      d.functionalCommunication.hhieScore = 50;
    });
    const g = engine.calculateHearingGrade(s);
    for (const id of ['WR-001', 'WR-002', 'ABG-001', 'ABG-002', 'TIN-001', 'VEST-001', 'VEST-002', 'FUNC-001']) {
      assert.ok(g.firedRules.some((r) => r.id === id), `expected rule ${id}`);
    }
    const flags = engine.detectAdditionalFlags(s);
    for (const id of [
      'FLAG-SUDDEN-001',
      'FLAG-ASYMM-001',
      'FLAG-VERTIGO-001',
      'FLAG-OTOTOXIC-001',
      'FLAG-PULSATILE-001',
      'FLAG-NEUROMA-001',
      'FLAG-MENIERES-001',
      'FLAG-DISCHARGE-001',
      'FLAG-TM-RIGHT-001',
      'FLAG-TM-LEFT-001',
      'FLAG-AUTOIMMUNE-001',
      'FLAG-TINNITUS-SEVERE-001',
      'FLAG-FALLS-001',
      'FLAG-NOISE-001',
      'FLAG-CERUMEN-001',
      'FLAG-SURGERY-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Moderate word recognition (50-80%) and moderate THI (37-56).
  {
    const s = clone((d) => {
      d.audiometricResults.wordRecognitionScoreRight = 65;
      d.audiometricResults.wordRecognitionScoreLeft = 70;
      d.tinnitusAssessment.presence = 'yes';
      d.tinnitusAssessment.tinnitusHandicapInventoryScore = 45;
    });
    const g = engine.calculateHearingGrade(s);
    for (const id of ['WR-003', 'WR-004', 'TIN-002']) {
      assert.ok(g.firedRules.some((r) => r.id === id), `expected rule ${id}`);
    }
  }
};
