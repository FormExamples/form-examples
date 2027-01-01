import type { AssessmentData, FiredRule } from './types.js';

export function evaluatePasi(data: Partial<AssessmentData>) {
  const d = data || {};
  const p = d.pasi || ({} as Partial<AssessmentData['pasi']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const regions = [
    { name: 'Head', w: 0.1, area: p.headArea, sev: p.headSeveritySum },
    { name: 'Upper limbs', w: 0.2, area: p.upperArea, sev: p.upperSeveritySum },
    { name: 'Trunk', w: 0.3, area: p.trunkArea, sev: p.trunkSeveritySum },
    { name: 'Lower limbs', w: 0.4, area: p.lowerArea, sev: p.lowerSeveritySum }
  ];

  let total = 0;
  let allPresent = true;
  for (const reg of regions) {
    const a = typeof reg.area === 'number' && Number.isFinite(reg.area) ? reg.area : null;
    const s = typeof reg.sev === 'number' && Number.isFinite(reg.sev) ? reg.sev : null;
    if (a === null) {
      missingItems.push(`${reg.name} area (0–6)`);
      allPresent = false;
    }
    if (s === null) {
      missingItems.push(`${reg.name} severity sum E+I+D (0–12)`);
      allPresent = false;
    }
    if (a === 0 && s !== null && s > 0) {
      // Signs in a region with no affected area contradict each other.
      missingItems.push(`${reg.name} area above 0, or severity 0 (they contradict)`);
      allPresent = false;
    }
    if (a !== null && s !== null) {
      const contrib = reg.w * a * s;
      total += contrib;
      if (contrib > 0) {
        firedRules.push({
          id: `R-PASI-${reg.name.slice(0, 3).toUpperCase()}`,
          instrument: 'pasi',
          points: Math.round(contrib * 10),
          band: '',
          category: 'region-score',
          description: `${reg.name}: ${reg.w} × area(${a}) × E+I+D(${s}) = ${contrib.toFixed(1)}.`
        });
      }
    }
  }
  const pasi = allPresent ? Math.round(total * 10) / 10 : null;
  return { pasi, firedRules, missingItems };
}
