export const ANAESTHETIC_EVENTS = {
  'failed-intubation': { label: 'Failed intubation', band: 'high-risk' },
  awareness: { label: 'Awareness under anaesthesia', band: 'high-risk' },
  anaphylaxis: { label: 'Anaphylaxis', band: 'high-risk' },
  'malignant-hyperthermia': { label: 'Malignant hyperthermia', band: 'critical' },
  'sux-apnoea': { label: 'Suxamethonium apnoea', band: 'high-risk' },
  aspiration: { label: 'Pulmonary aspiration', band: 'high-risk' },
  'cardiac-arrest': { label: 'Cardiac arrest', band: 'critical' },
  'dental-injury': { label: 'Dental injury', band: 'complicated' },
  hypotension: { label: 'Sustained intra-operative hypotension', band: 'complicated' },
  other: { label: 'Other anaesthetic event', band: 'complicated' }
};

/** The recorded event; one that is not on the list is treated as "other". */
export function anaestheticEvent(d) {
  const event = d.anaesthesia.anaestheticEvent;
  if (event === '' || event === 'none') return null;
  return ANAESTHETIC_EVENTS[event] ?? { label: event, band: 'complicated' };
}

export function applyAnaestheticEventRules(d) {
  const fired = [];
  const event = anaestheticEvent(d);
  if (event) {
    fired.push({
      ruleId: `R-AE-${d.anaesthesia.anaestheticEvent}`,
      instrument: 'anaesthetic-event',
      grade: event.band === 'complicated' ? 'minor' : 'major',
      band: event.band,
      category: 'anaesthetic-event',
      description: event.label
    });
  }
  if (d.safety.intraOpArrest === 'yes') {
    fired.push({
      ruleId: 'R-AE-intra-op-arrest',
      instrument: 'anaesthetic-event',
      grade: 'major',
      band: 'critical',
      category: 'anaesthetic-event',
      description: 'Intra-operative cardiac or respiratory arrest'
    });
  }
  return fired;
}
