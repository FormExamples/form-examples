export const COUNT_CHECKS = [
  {
    id: 'swab',
    label: 'Swab count',
    first: (d) => d.safety.swabCountFirst,
    final: (d) => d.safety.swabCountFinal,
    agreed: (d) => d.safety.swabCountAgreed
  },
  {
    id: 'needle',
    label: 'Needle count',
    first: (d) => d.safety.needleCountFirst,
    final: (d) => d.safety.needleCountFinal,
    agreed: (d) => d.safety.needleCountAgreed
  },
  {
    id: 'instrument',
    label: 'Instrument count',
    first: (d) => d.safety.instrumentCountFirst,
    final: (d) => d.safety.instrumentCountFinal,
    agreed: (d) => d.safety.instrumentCountAgreed
  }
];

/**
 * The state of one count. Numbers that differ are a discrepancy whatever "agreed"
 * says; "explained" needs both an agreed count and a written resolution.
 */
export function countState(check, d) {
  const agreed = check.agreed(d);
  if (agreed === 'no') return 'disagreed';
  const first = check.first(d);
  const final = check.final(d);
  if (first !== null && final !== null && first !== final) {
    const resolved = agreed === 'yes' && d.safety.countDiscrepancyResolution.trim() !== '';
    return resolved ? 'explained' : 'mismatch';
  }
  return agreed === 'yes' ? 'agreed' : 'unconfirmed';
}

/** 'yes' only when all three counts are agreed; 'no' when any one is not. */
export function countsAgreed(d) {
  const states = COUNT_CHECKS.map((c) => countState(c, d));
  if (states.some((s) => s === 'disagreed' || s === 'mismatch')) return 'no';
  return states.some((s) => s === 'unconfirmed') ? '' : 'yes';
}

export function applyCountRules(d) {
  const fired = [];
  for (const c of COUNT_CHECKS) {
    const state = countState(c, d);
    if (state === 'agreed' || state === 'unconfirmed') continue;
    const numbers = `first ${c.first(d) ?? 'not recorded'}, final ${c.final(d) ?? 'not recorded'}`;
    const text = {
      disagreed: `${c.label} not agreed at sign-out (${numbers})`,
      mismatch: `${c.label} differs between first and final (${numbers})`,
      explained: `${c.label} differed and was resolved (${numbers})`
    }[state];
    fired.push({
      ruleId: `R-COUNT-${c.id}-${state}`,
      instrument: 'counts',
      grade: state,
      band: state === 'explained' ? 'high-risk' : 'critical',
      category: 'count',
      description: text
    });
  }
  return fired;
}
