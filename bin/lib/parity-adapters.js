'use strict';
/*
 * bin/lib/parity-adapters.js — for the few forms whose HTML and Svelte engines keep
 * the same answers, or give the same result, in a different layout. Read by
 * bin/test-engine-parity, so that these forms are compared like the rest.
 *
 * `state` turns the HTML front end's answers into the Svelte one's. `result` turns
 * the HTML engine's result into the Svelte engine's. `blank` turns the HTML blank form
 * into what its engine reads, where the page itself does that. Only the layout may change here:
 * a value that differs is a difference between the engines, to be fixed there.
 */

// { group: { field } } -> { field }; a field in `prefixed` gets its group's name.
const flatten = (prefixed = []) => (state) => {
  const out = {};
  for (const [group, fields] of Object.entries(state)) {
    for (const [name, value] of Object.entries(fields)) {
      const own = (group === 'worker' || group === 'manager') && prefixed.includes(name);
      out[own ? group + name[0].toUpperCase() + name.slice(1) : name] = value;
    }
  }
  return out;
};
const PERSON = ['name', 'role', 'jobTitle', 'department', 'email', 'phone'];

// { group: { field } } -> { groupField }, except for groups in `plain`.
const prefix = (plain, renamed = {}) => (state) => {
  const out = {};
  for (const [group, fields] of Object.entries(state)) {
    if (Array.isArray(fields)) { out[group] = fields; continue; }
    for (const [name, value] of Object.entries(fields)) {
      const key = plain.includes(group) ? name : group + name[0].toUpperCase() + name.slice(1);
      out[renamed[key] || key] = value;
    }
  }
  return out;
};

const pick = (state, prefix, names) =>
  Object.fromEntries(names.map((n) => [n, state[prefix ? prefix + n[0].toUpperCase() + n.slice(1) : n]]));
const number = (v) => (v === '' || v == null ? null : Number(v));

// Category counts by number -> a list in the same order.
const hospitalResult = (r) => ({
  reportedCount: r.recordedCount,
  categoryCounts: Object.entries(r.categoryCounts).map(([n, c]) => ({
    category: Number(n), categoryTitle: c.title, reported: c.recorded, total: c.total,
  })),
});

module.exports = {
  'cardiology-response': { state: flatten() },
  'fluid-balance-chart': {
    // One list with a direction -> a list for each direction.
    state: ({ entries, ...rest }) => {
      const side = (d) => entries.filter((e) => e.direction === d).map(({ direction, ...e }) => e);
      return { ...rest, intake: side('intake'), output: side('output') };
    },
  },
  'history-and-physical-examination': {
    blank: flatten(),
    state: (s) => ({
      encounter: pick(s, '', ['clinicianName', 'clinicianRole', 'registrationNumber', 'clerkedAt', 'careSetting', 'admissionSource']),
      identification: pick(s, '', ['patientIdentifier', 'ageBand', 'sex']),
      history: pick(s, '', ['presentingComplaint', 'historyOfPresentingComplaint', 'pastMedicalSurgicalHistory', 'drugHistory', 'allergyStatus', 'allergyDetail', 'familyHistory', 'socialHistory', 'systemsReview']),
      vitals: pick(s, '', ['temperature', 'heartRate', 'respiratoryRate', 'systolicBloodPressure', 'oxygenSaturation', 'consciousnessLevel']),
      examination: pick(s, '', ['examCardiovascular', 'examRespiratory', 'examAbdominal', 'examNeurological', 'examOther', 'investigations']),
      assessment: pick(s, '', ['impression', 'redFlagFindings', 'managementPlan', 'clinicalNote']),
    }),
  },
  'hospital-dashboard-metrics': { result: hospitalResult },
  'hospital-performance-indicators': { result: hospitalResult },
  meeting: {
    state: (s) => {
      const recurrence = pick(s, 'recurring', ['frequency', 'intervalCount', 'byDayOfWeek', 'byDayOfMonth', 'bySetPosition', 'byMonthOfYear', 'seriesCount', 'seriesUntil']);
      recurrence.intervalCount = number(recurrence.intervalCount);
      recurrence.seriesCount = number(recurrence.seriesCount);
      return {
        organizer: pick(s, 'organizer', ['name', 'email', 'role', 'organisation', 'team', 'timezone']),
        meta: pick(s, '', ['status', 'title', 'purpose', 'longDescription', 'category', 'visibility']),
        invitation: pick(s, '', ['scheduledStartAt', 'scheduledEndAt', 'timezone', 'location', 'videoUrl', 'phoneNumber', 'dialInCode', 'joiningInstructions', 'calendarUid']),
        agenda: s.agenda,
        participants: s.participants,
        resources: s.resources,
        recurrence,
        summary: pick(s, '', ['summary', 'actualStartAt', 'actualEndAt']),
        results: pick(s, '', ['actionItems', 'outputs', 'outcomes']),
        signoff: pick(s, '', ['overallResult', 'additionalNotes', 'signedByName', 'signedAt']),
      };
    },
  },
  'neurodiversity-adjustment-request': { state: flatten(PERSON) },
  'neurodiversity-adjustment-response': { state: flatten(PERSON) },
  'neurodiversity-adjustment-review': { state: flatten(PERSON) },
  'who-surgical-safety-checklist': { state: prefix(['caseDetails', 'summary']) },
};
