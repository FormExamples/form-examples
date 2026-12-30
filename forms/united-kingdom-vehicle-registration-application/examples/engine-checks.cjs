'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // V62 replacement with missing V5C status and missing registration number.
  {
    const d = structuredClone(personas[0].state);
    d.application.applicationType = 'v62-replacement-v5c';
    d.application.v5cStatus = '';
    d.vehicle.registrationNumber = '';
    const r = engine.validateApplication(d);
    const ids = new Set(r.rules.map((rule) => rule.ruleId));
    assert.ok(ids.has('R-MISSING-V5C-STATUS-01'));
    assert.ok(ids.has('R-MISSING-REGISTRATION-01'));
  }

  // First registration (V55/4) with missing VIN, engine number, and manufacture/first-used dates.
  {
    const d = structuredClone(personas[5].state);
    d.vehicle.vehicleIdentificationNumber = '';
    d.vehicle.engineNumber = '';
    d.vehicle.dateOfManufacture = null;
    d.vehicle.dateFirstUsed = null;
    const r = engine.validateApplication(d);
    const ids = new Set(r.rules.map((rule) => rule.ruleId));
    assert.ok(ids.has('R-MISSING-VIN-01'));
    assert.ok(ids.has('R-MISSING-ENGINE-NUMBER-01'));
    assert.ok(ids.has('R-MISSING-VEHICLE-DATE-01'));
  }

  // Imported vehicle with missing export country, import date, and NOVA reference.
  {
    const d = structuredClone(personas[9].state);
    d.importDetails.countryOfExport = '';
    d.importDetails.importDate = null;
    d.importDetails.novaStatus = 'notified';
    d.importDetails.novaReference = '';
    const r = engine.validateApplication(d);
    const ids = new Set(r.rules.map((rule) => rule.ruleId));
    assert.ok(ids.has('R-MISSING-EXPORT-COUNTRY-01'));
    assert.ok(ids.has('R-MISSING-IMPORT-DATE-01'));
    assert.ok(ids.has('R-NOVA-REFERENCE-01'));
  }
};
