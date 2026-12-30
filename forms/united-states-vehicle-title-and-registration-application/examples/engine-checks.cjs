'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Out-of-state CA transfer missing previousState and vinVerification, short VIN, model year out of VIN range,
  // co-owner missing conjunction, business with driver-license ID, heavy-truck missing GVWR,
  // odometer > 1M + exceeds-mechanical-limits + buyer not acknowledged, salvage brand on title-and-registration,
  // new lien without lienholder, used vehicle with MSO, missing purchase price & tax amount, application before acquisition.
  {
    const d = structuredClone(personas[0].state);
    d.application.outOfStateTransfer = 'yes';
    d.application.previousState = '';
    d.application.transactionType = 'title-and-registration';
    d.application.vehicleCondition = 'used';
    d.application.acquisitionDate = '2026-09-10';
    d.application.applicationDate = '2026-09-01';
    d.owner.ownerType = 'business';
    d.owner.identificationType = 'driver-license';
    d.owner.coOwnerName = 'Alex Doe';
    d.owner.coOwnerConjunction = '';
    d.vehicle.vin = 'SHORTVIN';
    d.vehicle.modelYear = 2045;
    d.vehicle.vehicleClass = 'heavy-truck';
    d.vehicle.gvwrLbs = null;
    d.odometer.odometerReading = 1500000;
    d.odometer.odometerStatus = 'exceeds-mechanical-limits';
    d.odometer.sellerOdometerStatement = 'yes';
    d.odometer.buyerOdometerAcknowledged = 'no';
    d.titleHistory.titleBrand = 'salvage';
    d.titleHistory.titleDocument = 'manufacturer-statement-of-origin';
    d.lien.lienStatus = 'new-lien';
    d.lien.lienholderName = '';
    d.compliance.vinVerification = 'pending';
    d.feesTax.purchasePriceUsd = null;
    d.feesTax.salesTaxStatus = 'due-at-title';
    d.feesTax.salesTaxAmountUsd = null;

    const r = engine.validateApplication(d);
    assert.ok(r.outstandingItemCount > 0);
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-VIN-001'));
    assert.ok(ids.has('F-ODOMETER-003'));
    assert.ok(ids.has('F-ODOMETER-004'));
    assert.ok(ids.has('F-ODOMETER-006'));
    assert.ok(ids.has('F-BRAND-006'));
    assert.ok(ids.has('F-LIEN-002'));
    assert.ok(ids.has('F-TITLE-004'));
    assert.ok(ids.has('F-OWNER-002'));
    assert.ok(ids.has('F-OWNER-004'));
    assert.ok(ids.has('F-INSPECTION-002'));
    assert.ok(ids.has('F-DATE-001'));
    assert.ok(ids.has('F-WEIGHT-001'));
  }

  // VIN year mismatch, used vehicle with 0 odometer, previousState equal to current state, gift with tax due-at-title.
  {
    const d = structuredClone(personas[0].state);
    d.vehicle.modelYear = 2015;
    d.odometer.odometerReading = 0;
    d.application.vehicleCondition = 'used';
    d.application.outOfStateTransfer = 'yes';
    d.application.previousState = 'CA';
    d.application.acquisitionMethod = 'gift';
    d.feesTax.salesTaxStatus = 'due-at-title';
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-VIN-003'));
    assert.ok(ids.has('F-ODOMETER-007'));
    assert.ok(ids.has('F-DATE-002'));
    assert.ok(ids.has('F-TAX-004'));
  }

  // Invalid VIN characters, new vehicle with prior title, tax exempt without exemption reason.
  {
    const d = structuredClone(personas[0].state);
    d.vehicle.vin = '1HGCM82633A00435I';
    d.application.vehicleCondition = 'new';
    d.titleHistory.titleDocument = 'previous-title';
    d.feesTax.salesTaxStatus = 'exempt';
    d.feesTax.taxExemptionReason = '';
    const r = engine.validateApplication(d);
    assert.ok(r.outstandingItemCount > 0);
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-VIN-001'));
    assert.ok(ids.has('F-TITLE-003'));
    assert.ok(ids.has('F-TAX-003'));
  }
};
