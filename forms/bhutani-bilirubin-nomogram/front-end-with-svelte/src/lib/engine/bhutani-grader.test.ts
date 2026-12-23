import { describe, it, expect } from 'vitest';
import { gradeBhutani } from './bhutani-grader';
import { detectFlaggedIssues } from './flagged-issues';
import { gestationBand, percentileTracks, thresholds } from './bhutani-rules';
import { riskZoneText } from './result-text';
import type { AssessmentData } from './types';

/**
 * A blank assessment (mirrors the store's `createDefaultAssessment`). Defined
 * locally so the engine tests never import the store, which pulls in the
 * SvelteKit-only `$app/environment` module.
 */
function createDefaultAssessment(): AssessmentData {
  return {
    context: { clinicianName: '', clinicianRole: '', assessedAt: '', careSetting: '' },
    identification: { infantIdentifier: '', sex: '', bornAt: '', gestationalAgeWeeks: null },
    measurement: { ageHours: null, totalSerumBilirubinUmolL: null, measurementMethod: '' },
    riskFactors: {
      pretermUnder38: '',
      previousSiblingJaundice: '',
      exclusiveBreastfeeding: '',
      bruising: '',
      bloodGroupIncompatibility: '',
      earlyOnsetUnder24h: ''
    },
    note: { clinicalNote: '' }
  };
}

/** A term infant assessed at 24 h; TSB filled in by each test. */
function createTermInfant(): AssessmentData {
  const d = createDefaultAssessment();
  d.context = {
    clinicianName: 'Dr A. Khan',
    clinicianRole: 'paediatrician',
    assessedAt: '2026-06-20T09:30',
    careSetting: 'postnatal-ward'
  };
  d.identification = {
    infantIdentifier: 'NN-1001',
    sex: 'male',
    bornAt: '2026-06-19T09:30',
    gestationalAgeWeeks: 40
  };
  d.measurement.ageHours = 24;
  d.measurement.measurementMethod = 'serum';
  return d;
}

// At 24 h the tracks are 4.9, 6.1 and 7.8 mg/dL: 83.79, 104.31 and 133.38 µmol/L.
const TRACKS_24 = percentileTracks(24);

describe('bhutani percentile tracks', () => {
  it('interpolates the anchored tracks at 24 h', () => {
    expect(TRACKS_24.p40).toBeCloseTo(83.79);
    expect(TRACKS_24.p75).toBeCloseTo(104.31);
    expect(TRACKS_24.p95).toBeCloseTo(133.38);
  });
});

describe('bhutani zone lookup (boundaries at 24 h)', () => {
  it('classifies below p40 as low', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 83; // < 83.79
    const r = gradeBhutani(d);
    expect(r.riskZone).toBe('low');
    expect(r.percentileBand).toBe('<40');
  });

  it('classifies just above p40 as low-intermediate', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 84; // >= p40
    const r = gradeBhutani(d);
    expect(r.riskZone).toBe('low-intermediate');
    expect(r.percentileBand).toBe('40-75');
  });

  it('classifies just above p75 as high-intermediate', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 105; // >= p75
    const r = gradeBhutani(d);
    expect(r.riskZone).toBe('high-intermediate');
    expect(r.percentileBand).toBe('75-95');
  });

  it('classifies just above p95 as high', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 134; // >= p95
    const r = gradeBhutani(d);
    expect(r.riskZone).toBe('high');
    expect(r.percentileBand).toBe('>=95');
  });

  it('classifies just below p95 as high-intermediate', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 133; // < 133.38
    expect(gradeBhutani(d).riskZone).toBe('high-intermediate');
  });
});

describe('bhutani treatment-threshold comparison', () => {
  it('flags at or above the phototherapy line but below exchange', () => {
    // Term at 24 h: phototherapy = 200, exchange = 300 µmol/L.
    const t = thresholds('term', 24);
    expect(t).toEqual({ phototherapy: 200, exchange: 300 });

    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 200; // == phototherapy, < exchange
    const r = gradeBhutani(d);
    expect(r.abovePhototherapy).toBe(true);
    expect(r.aboveExchange).toBe(false);
  });

  it('flags at or above the exchange line', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 300; // == exchange
    const r = gradeBhutani(d);
    expect(r.abovePhototherapy).toBe(true);
    expect(r.aboveExchange).toBe(true);
  });

  it('stays below both thresholds for a modest TSB', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 150;
    const r = gradeBhutani(d);
    expect(r.abovePhototherapy).toBe(false);
    expect(r.aboveExchange).toBe(false);
  });
});

describe('bhutani gestation-curve selection', () => {
  it('maps weeks to the correct threshold band', () => {
    expect(gestationBand(40)).toBe('term');
    expect(gestationBand(38)).toBe('term');
    expect(gestationBand(37)).toBe('37');
    expect(gestationBand(36)).toBe('36');
    expect(gestationBand(35)).toBe('35');
    expect(gestationBand(34)).toBe('34');
    expect(gestationBand(28.6)).toBe('28');
    expect(gestationBand(22)).toBe('under23');
    expect(gestationBand(null)).toBe('');
  });

  it('uses a lower phototherapy threshold for lower gestation at the same age', () => {
    const d = createTermInfant();
    d.identification.gestationalAgeWeeks = 34;
    d.measurement.totalSerumBilirubinUmolL = 150;
    const r = gradeBhutani(d);
    expect(r.gestationBand).toBe('34');
    // From 40 at birth to 34 × 10 − 100 = 240 at 72 h: 40 + 200 / 3 = 106.7 at 24 h.
    expect(r.phototherapyThreshold).toBe(106.7);
    expect(r.abovePhototherapy).toBe(true);
  });
});

describe('bhutani edge cases', () => {
  it('leaves the zone unassigned and flags incomplete data when inputs are missing', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = null;
    const r = gradeBhutani(d);
    expect(r.riskZone).toBeNull();
    expect(r.percentileBand).toBeNull();
    expect(r.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-001')).toBe(true);
  });

  it('assigns no zone outside the nomogram but still applies the NICE line', () => {
    const d = createTermInfant();
    d.measurement.ageHours = 240;
    d.measurement.totalSerumBilirubinUmolL = 360;
    const r = gradeBhutani(d);
    expect(r.outOfRange).toBe(true);
    expect(r.riskZone).toBeNull();
    expect(r.phototherapyThreshold).toBe(350);
    expect(r.abovePhototherapy).toBe(true);
    expect(r.flaggedIssues.some((f) => f.id === 'F-OUT-OF-RANGE-AGE-001')).toBe(true);
  });
});

describe('NICE CG98 thresholds', () => {
  it.each([
    [0, 100, 100],
    [6, 125, 150],
    [30, 212, 350],
    [42, 237, 450],
    [48, 250, 450],
    [72, 300, 450],
    [96, 350, 450],
    [168, 350, 450]
  ])('at %i h for 38 weeks or more is %i / %i', (age, phototherapy, exchange) => {
    expect(thresholds('term', age)).toEqual({ phototherapy, exchange });
  });

  it('treats 220 µmol/L at 28 weeks and 96 h (line 28 × 10 − 100 = 180)', () => {
    const d = createTermInfant();
    d.identification.gestationalAgeWeeks = 28;
    d.measurement.ageHours = 96;
    d.measurement.totalSerumBilirubinUmolL = 220;
    const r = gradeBhutani(d);
    expect(r.phototherapyThreshold).toBe(180);
    expect(r.exchangeThreshold).toBe(280);
    expect(r.abovePhototherapy).toBe(true);
    expect(r.aboveExchange).toBe(false);
    expect(r.riskZone).toBeNull();
  });

  it('does not call 360 µmol/L at term and 48 h an exchange level', () => {
    const d = createTermInfant();
    d.measurement.ageHours = 48;
    d.measurement.totalSerumBilirubinUmolL = 360;
    const r = gradeBhutani(d);
    expect(r.exchangeThreshold).toBe(450);
    expect(r.aboveExchange).toBe(false);
    expect(r.abovePhototherapy).toBe(true);
  });
});

describe('incomplete assessments', () => {
  it('shows a blank form as incomplete', () => {
    const r = gradeBhutani(createDefaultAssessment());
    expect(riskZoneText(r)).toBe('Incomplete');
    expect(r.abovePhototherapy).toBeNull();
    expect(r.missingItems).toHaveLength(3);
  });

  it('withholds a reassuring result when gestational age is missing', () => {
    const d = createTermInfant();
    d.identification.gestationalAgeWeeks = null;
    d.measurement.totalSerumBilirubinUmolL = 80;
    const r = gradeBhutani(d);
    expect(r.riskZone).toBeNull();
    expect(r.abovePhototherapy).toBeNull();
    expect(r.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-001')).toBe(true);
  });

  it('still shows a level that needs treatment at any gestation', () => {
    const d = createTermInfant();
    d.identification.gestationalAgeWeeks = null;
    d.measurement.totalSerumBilirubinUmolL = 320;
    const r = gradeBhutani(d);
    expect(r.aboveExchange).toBe(true);
    expect(r.provisional).toBe(true);
    expect(r.flaggedIssues.some((f) => f.id === 'F-ABOVE-EXCHANGE-001')).toBe(true);
  });
});

describe('bhutani flagged-issue detection', () => {
  it('raises the exchange emergency flag above the exchange line', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 300; // >= exchange 300 and >= p95 133
    const r = gradeBhutani(d);
    expect(r.flaggedIssues.some((f) => f.id === 'F-ABOVE-EXCHANGE-001')).toBe(true);
    // The phototherapy flag is suppressed when the exchange flag fires.
    expect(r.flaggedIssues.some((f) => f.id === 'F-ABOVE-PHOTOTHERAPY-001')).toBe(false);
  });

  it('raises the early-jaundice flag when onset is before 24 h', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 120;
    d.riskFactors.earlyOnsetUnder24h = 'yes';
    const r = gradeBhutani(d);
    expect(r.flaggedIssues.some((f) => f.id === 'F-EARLY-JAUNDICE-001')).toBe(true);
  });

  it('collects fired risk factors and raises the risk-factors flag', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 120;
    d.riskFactors.bruising = 'yes';
    d.riskFactors.exclusiveBreastfeeding = 'yes';
    const r = gradeBhutani(d);
    expect(r.firedRiskFactors).toHaveLength(2);
    expect(r.flaggedIssues.some((f) => f.id === 'F-RISK-FACTORS-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 300;
    d.riskFactors.bruising = 'yes';
    const r = gradeBhutani(d);
    const order: Record<string, number> = { high: 0, medium: 1, low: 2 };
    const priorities = r.flaggedIssues.map((f) => f.priority);
    const sorted = [...priorities].sort((a, b) => order[a] - order[b]);
    expect(priorities).toEqual(sorted);
  });

  it('raises no red flags for a low-zone infant below both thresholds', () => {
    const d = createTermInfant();
    d.measurement.totalSerumBilirubinUmolL = 80; // < p40 83.79; < phototherapy 200
    const flags = detectFlaggedIssues(d, gradeBhutani(d));
    expect(flags).toHaveLength(0);
  });
});
