'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const ready = personas[0];
  assert.ok(ready, 'expected base persona');

  const base = (over = {}) => ({
    ...structuredClone(ready.state),
    ...over
  });

  // Blocked: missing intended purpose, and IVD out of scope.
  {
    const g = engine.gradeDevice(base({ intendedPurpose: '' }));
    assert.equal(g.regulatoryReadiness, 'blocked');
    assert.ok(g.additionalFlags.some((f) => f.flagId === 'F-PURPOSE-001'));

    const ivd = engine.gradeDevice(base({ isInVitroDiagnostic: 'yes' }));
    assert.equal(ivd.regulatoryReadiness, 'blocked');
    assert.ok(ivd.additionalFlags.some((f) => f.flagId === 'F-IVD-001'));
  }

  // Non-invasive Rule 2 (connected to IIa+ active vs standalone) + measuring suffix 'm'.
  {
    const g1 = engine.gradeDevice(
      base({
        deviceKind: 'non-invasive',
        channelsOrStoresBodySubstances: 'yes',
        connectedToActiveDeviceClassIiaOrHigher: 'yes'
      })
    );
    assert.equal(g1.computedDeviceClass, 'IIa');
    assert.equal(g1.determiningRule, 'R-MDR-2-IIa');

    const g2 = engine.gradeDevice(
      base({
        deviceKind: 'non-invasive',
        channelsOrStoresBodySubstances: 'yes',
        connectedToActiveDeviceClassIiaOrHigher: 'no',
        hasMeasuringFunction: 'yes'
      })
    );
    assert.equal(g2.computedDeviceClass, 'I');
    assert.equal(g2.classSuffix, 'm');
    assert.equal(g2.conformityRoute, 'notified-body-partial');
  }

  // Invasive via body orifice: transient, short-term (minor vs other), long-term (minor vs other).
  {
    assert.equal(
      engine.gradeDevice(base({ deviceKind: 'invasive-body-orifice', contactDuration: 'transient' }))
        .computedDeviceClass,
      'I'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'invasive-body-orifice',
          contactDuration: 'short-term',
          bodySite: 'oral-nasal-ear'
        })
      ).computedDeviceClass,
      'I'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'invasive-body-orifice',
          contactDuration: 'short-term',
          bodySite: 'other-orifice'
        })
      ).computedDeviceClass,
      'IIa'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'invasive-body-orifice',
          contactDuration: 'long-term',
          bodySite: 'oral-nasal-ear'
        })
      ).computedDeviceClass,
      'IIa'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'invasive-body-orifice',
          contactDuration: 'long-term',
          bodySite: 'other-orifice'
        })
      ).computedDeviceClass,
      'IIb'
    );
  }

  // Surgically invasive & implantable: Rules 6 (reusable -> Ir), 7, 8 (high-risk site -> III).
  {
    const reusable = engine.gradeDevice(
      base({
        deviceKind: 'surgically-invasive',
        contactDuration: 'transient',
        reusableSurgicalInstrument: 'yes'
      })
    );
    assert.equal(reusable.computedDeviceClass, 'I');
    assert.equal(reusable.classSuffix, 'r');

    const shortSurg = engine.gradeDevice(
      base({ deviceKind: 'surgically-invasive', contactDuration: 'short-term' })
    );
    assert.equal(shortSurg.determiningRule, 'R-MDR-7-IIa');

    const imp = engine.gradeDevice(
      base({ deviceKind: 'implantable', bodySite: 'heart' })
    );
    assert.equal(imp.determiningRule, 'R-MDR-8-III');
  }

  // Active devices: Rules 9, 10, 12, 13, 22.
  {
    assert.equal(
      engine.gradeDevice(base({ deviceKind: 'active' })).determiningRule,
      'R-MDR-13-I'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'active',
          activeTherapeutic: 'yes',
          administersOrExchangesEnergy: 'yes',
          energyPotentiallyHazardous: 'no'
        })
      ).determiningRule,
      'R-MDR-9-IIa'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'active',
          activeTherapeutic: 'yes',
          administersOrExchangesEnergy: 'yes',
          energyPotentiallyHazardous: 'yes'
        })
      ).determiningRule,
      'R-MDR-9-IIb'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'active',
          activeDiagnostic: 'yes',
          monitorsVitalPhysiologicalParameters: 'yes'
        })
      ).determiningRule,
      'R-MDR-10-IIb'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'active',
          activeDiagnostic: 'yes',
          monitorsVitalPhysiologicalParameters: 'no'
        })
      ).determiningRule,
      'R-MDR-10-IIa'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'active',
          administersOrRemovesMedicinalSubstances: 'yes',
          administrationPotentiallyHazardous: 'yes'
        })
      ).determiningRule,
      'R-MDR-12-IIb'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'active',
          administersOrRemovesMedicinalSubstances: 'yes',
          administrationPotentiallyHazardous: 'no'
        })
      ).determiningRule,
      'R-MDR-12-IIa'
    );
    assert.equal(
      engine.gradeDevice(base({ deviceKind: 'active', closedLoopTherapy: 'yes' })).determiningRule,
      'R-MDR-22-III'
    );
  }

  // Software Rule 11 branches.
  {
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'software',
          softwarePurpose: 'provides-information-for-decisions',
          softwareWorstCaseHarm: 'death-or-irreversible-deterioration'
        })
      ).computedDeviceClass,
      'III'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'software',
          softwarePurpose: 'provides-information-for-decisions',
          softwareWorstCaseHarm: 'serious-deterioration-or-surgical-intervention'
        })
      ).computedDeviceClass,
      'IIb'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'software',
          softwarePurpose: 'provides-information-for-decisions',
          softwareWorstCaseHarm: 'other'
        })
      ).computedDeviceClass,
      'IIa'
    );
    const missingHarm = engine.gradeDevice(
      base({
        deviceKind: 'software',
        softwarePurpose: 'provides-information-for-decisions',
        softwareWorstCaseHarm: ''
      })
    );
    assert.equal(missingHarm.computedDeviceClass, 'IIb');
    assert.ok(missingHarm.additionalFlags.some((f) => f.flagId === 'F-SAMD-002'));

    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'software',
          softwarePurpose: 'monitors-physiological-processes',
          monitorsVitalPhysiologicalParameters: 'yes'
        })
      ).computedDeviceClass,
      'IIb'
    );
    assert.equal(
      engine.gradeDevice(
        base({
          deviceKind: 'software',
          softwarePurpose: 'monitors-physiological-processes',
          monitorsVitalPhysiologicalParameters: 'no'
        })
      ).computedDeviceClass,
      'IIa'
    );

    const noPurpose = engine.gradeDevice(
      base({ deviceKind: 'software', softwarePurpose: '' })
    );
    assert.equal(noPurpose.computedDeviceClass, 'IIa');
    assert.ok(noPurpose.additionalFlags.some((f) => f.flagId === 'F-SAMD-003'));

    assert.equal(
      engine.gradeDevice(base({ deviceKind: 'software', softwarePurpose: 'none' }))
        .computedDeviceClass,
      'I'
    );
  }

  // Special rules: 14, 15, 16, 18, 19, 21 + fallback default Rule 1 + override + readiness gaps.
  {
    const special = engine.gradeDevice(
      base({
        deviceKind: 'other',
        containsMedicinalSubstance: 'yes',
        containsHumanOrAnimalTissue: 'yes',
        containsNanomaterialWithHighExposurePotential: 'yes',
        contraceptionOrStiPrevention: 'yes',
        disinfectsOrCleansDevices: 'yes',
        composedOfAbsorbedSubstances: 'yes',
        bodySite: 'other-orifice',
        finalDeviceClass: 'IIb',
        overrideReason: '',
        clinicalEvidenceStatus: 'partial',
        riskManagementFileIso14971: 'no',
        qualityManagementSystemIso13485: 'no',
        cybersecurityAssessmentDone: 'no',
        postMarketSurveillancePlan: 'no',
        uniqueDeviceIdentifierAssigned: 'no',
        activeDiagnostic: 'yes'
      })
    );
    assert.equal(special.computedDeviceClass, 'III');
    assert.equal(special.finalDeviceClass, 'IIb');
    assert.equal(special.regulatoryReadiness, 'gaps');
    for (const id of [
      'F-MEDICINAL-001',
      'F-TISSUE-001',
      'F-NANO-001',
      'F-OVERRIDE-001',
      'F-EVIDENCE-002',
      'F-RISK-001',
      'F-QMS-001',
      'F-CYBER-001',
      'F-PMS-001',
      'F-UDI-001'
    ]) {
      assert.ok(special.additionalFlags.some((f) => f.flagId === id), `expected ${id}`);
    }

    // Fallback default Rule 1 when deviceKind doesn't match switch and no other rule fires.
    const fallback = engine.gradeDevice(
      base({
        deviceKind: 'other',
        clinicalEvidenceStatus: 'none',
        finalDeviceClass: 'IIa',
        overrideReason: 'Conservative assessor classification'
      })
    );
    assert.equal(fallback.computedDeviceClass, 'I');
    assert.equal(fallback.determiningRule, 'R-MDR-1-I');
    assert.ok(fallback.additionalFlags.some((f) => f.flagId === 'F-EVIDENCE-001'));
    assert.ok(fallback.additionalFlags.some((f) => f.flagId === 'F-OVERRIDE-001'));
  }
};
