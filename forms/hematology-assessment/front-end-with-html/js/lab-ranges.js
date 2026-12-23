const ROWS = [
  ['bloodCount', 'Hemoglobin', (d) => d.bloodCountAnalysis.hemoglobin, 12, 17, 6, 22],
  ['bloodCount', 'Hematocrit', (d) => d.bloodCountAnalysis.hematocrit, 36, 52, 20, 65],
  ['bloodCount', 'Red cell count', (d) => d.bloodCountAnalysis.redBloodCellCount, 4, 6, 2, 8],
  ['bloodCount', 'White cell count', (d) => d.bloodCountAnalysis.whiteBloodCellCount, 4, 11, 1, 30],
  ['bloodCount', 'Platelet count', (d) => d.bloodCountAnalysis.plateletCount, 150, 400, 20, 1000],
  ['bloodCount', 'MCV', (d) => d.bloodCountAnalysis.meanCorpuscularVolume, 80, 100, 50, 130],
  ['bloodCount', 'MCH', (d) => d.bloodCountAnalysis.meanCorpuscularHemoglobin, 27, 33, 15, 45],
  ['bloodCount', 'RDW', (d) => d.bloodCountAnalysis.redCellDistributionWidth, 11.5, 14.5, 8, 25],
  ['coagulation', 'Prothrombin time', (d) => d.coagulationStudies.prothrombinTime, 11, 13.5, 8, 30],
  ['coagulation', 'INR', (d) => d.coagulationStudies.inr, 0.8, 1.2, 0.5, 5],
  [
    'coagulation',
    'aPTT',
    (d) => d.coagulationStudies.activatedPartialThromboplastinTime,
    25,
    35,
    15,
    80
  ],
  ['coagulation', 'Fibrinogen', (d) => d.coagulationStudies.fibrinogen, 200, 400, 50, 800],
  ['coagulation', 'D-dimer', (d) => d.coagulationStudies.dDimer, 0, 0.5, 0, 5],
  ['iron', 'Serum iron', (d) => d.ironStudies.serumIron, 60, 170, 10, 300],
  ['iron', 'TIBC', (d) => d.ironStudies.totalIronBindingCapacity, 250, 370, 100, 600],
  ['iron', 'Transferrin saturation', (d) => d.ironStudies.transferrinSaturation, 20, 50, 5, 90],
  ['iron', 'Ferritin', (d) => d.ironStudies.serumFerritin, 20, 250, 5, 1000],
  ['iron', 'Reticulocyte count', (d) => d.ironStudies.reticulocyteCount, 0.5, 2.5, 0.1, 10]
];

const LAB_RANGES = ROWS.map(([panel, label, value, low, high, farLow, farHigh]) => ({
  panel,
  label,
  value,
  low,
  high,
  farLow,
  farHigh
}));

/** How far a value is outside its range, 0 to 100. Any value outside scores at least 1. */
function deviation(value, range) {
  if (value >= range.low && value <= range.high) return 0;
  const share =
    value < range.low
      ? (range.low - value) / Math.max(range.low - range.farLow, 0.01)
      : (value - range.high) / Math.max(range.farHigh - range.high, 0.01);
  return Math.max(1, Math.round(Math.min(share, 1) * 100));
}

/** The deviation of every entered result, for one panel or for all. */
function deviations(data, panel) {
  return LAB_RANGES.flatMap((range) => {
    const value = range.value(data);
    if (value === null || (panel && range.panel !== panel)) return [];
    return [{ label: range.label, score: deviation(value, range) }];
  });
}

/**
 * The entered result furthest outside its range, or null when none is entered. The worst
 * result counts, not the average: normal results must not hide a dangerous one.
 */
function worstDeviation(data, panel) {
  return deviations(data, panel).reduce(
    (worst, item) => (worst === null || item.score > worst.score ? item : worst),
    null
  );
}

/** The results that must be entered before the panel can be called normal. */
function missingCoreResults(data) {
  const { hemoglobin, whiteBloodCellCount, plateletCount } = data.bloodCountAnalysis;
  return [
    ['hemoglobin', hemoglobin],
    ['white cell count', whiteBloodCellCount],
    ['platelet count', plateletCount]
  ]
    .filter(([, value]) => value === null)
    .map(([label]) => label);
}

export { deviations, worstDeviation, missingCoreResults };
