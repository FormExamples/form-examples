'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: base } = personas.find((p) => p.name === 'compliant-train-fare-approve');

  function run(mut) {
    const s = structuredClone(base);
    mut(s);
    return engine.calculateGrade(s);
  }

  // Foreign currency without exchange rate -> incomplete compliance + F-FOREIGN-CURRENCY-1
  {
    const g = run((s) => {
      s.items[0].currency = 'EUR';
      s.items[0].exchangeRate = null;
      s.items[0].vatAmount = 5;
    });
    assert.equal(g.complianceBand, '');
    assert.equal(g.recommendation, 'request-more-information');
    assert.ok(g.flags.some((f) => f.flagId === 'F-FOREIGN-CURRENCY-1'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-001'));
  }

  // Foreign currency with VAT and valid exchange rate -> compliant
  {
    const g = run((s) => {
      s.items[0].currency = 'EUR';
      s.items[0].exchangeRate = 0.85;
      s.items[0].vatAmount = 5;
    });
    assert.equal(g.complianceBand, 'compliant');
    assert.equal(g.recommendation, 'approve');
  }

  // Future expense date -> R-COMP-FUTURE-01 + needs-review + escalate
  {
    const g = run((s) => {
      s.items[0].expenseDate = '2026-10-25';
    });
    assert.equal(g.complianceBand, 'needs-review');
    assert.equal(g.recommendation, 'escalate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-COMP-FUTURE-01'));
  }

  // Mileage without distance -> R-COMP-MILEAGE-01
  {
    const g = run((s) => {
      s.items[0].category = 'mileage';
      s.items[0].mileageDistanceMiles = null;
    });
    assert.equal(g.complianceBand, 'needs-review');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-COMP-MILEAGE-01'));
  }

  // Line touched only via mileageDistanceMiles (isUsed branch)
  {
    const g = run((s) => {
      s.items.push({
        lineNumber: 2,
        expenseDate: '',
        category: '',
        description: '',
        merchant: '',
        currency: 'GBP',
        amount: null,
        vatAmount: null,
        exchangeRate: null,
        paymentMethod: '',
        mileageDistanceMiles: 25,
        receiptAttached: false,
        receiptReference: '',
        receiptMissingReason: '',
        priorApprovalObtained: false
      });
    });
    assert.equal(g.complianceBand, '');
    assert.equal(g.recommendation, 'request-more-information');
  }

  // Non-positive amount -> incomplete compliance
  {
    const g = run((s) => {
      s.items[0].amount = 0;
    });
    assert.equal(g.complianceBand, '');
    assert.equal(g.recommendation, 'request-more-information');
  }

  // Missing mandatory claim field (repayment.method) -> request-more-information + F-INCOMPLETE-001
  {
    const g = run((s) => {
      s.repayment.method = '';
    });
    assert.equal(g.complianceBand, 'compliant');
    assert.equal(g.recommendation, 'request-more-information');
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-001'));
  }

  // Bank transfer without valid last four digits -> request-more-information
  {
    const g = run((s) => {
      s.repayment.method = 'bank-transfer';
      s.repayment.bankAccountName = 'Funmi Adeyemi';
      s.repayment.bankAccountLastFour = '12';
    });
    assert.equal(g.recommendation, 'request-more-information');
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-001'));
  }
};
