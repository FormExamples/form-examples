'use strict';

// Only these three forms have no scoring engine. See etc/engine-parity-baseline.tsv.
module.exports = new Set([
  'architecture-decision-record', 'legal-requirements-privacy-notice', 'screening-program-privacy-notice',
]);
