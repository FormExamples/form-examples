'use strict';

const assert = require('node:assert/strict');
const { prepareComparison, grade, substance } = require('../test-engine-parity');

function readPath(record, path, label) {
  return path.split('.').reduce((parent, part) => {
    assert.ok(parent && Object.hasOwn(parent, part), label + ' ' + path);
    return parent[part];
  }, record);
}

function sectionOf(record, section) {
  return section === '$' ? record : readPath(record, section, 'unknown section');
}

// Only reviewed fields can determine completeness. Other sections may
// legitimately keep their reassuring results when a different section changes.
module.exports = async function checkClearedAnswers(slug, cases) {
  assert.ok(Array.isArray(cases) && cases.length, 'no single-answer cases');
  const pair = await prepareComparison(slug, 0);
  if (pair.status) throw new Error(pair.why);
  const { html, svelte, doc, toSvelte, toResult, svelteResult } = pair;
  let checked = 0;
  for (const { persona, set, before, after, flag, required } of cases) {
    const base = doc.personas.find((p) => p.name === persona);
    assert.ok(base, 'missing persona ' + persona);
    const state = structuredClone(base.state);
    for (const [section, changes] of Object.entries(set || {})) {
      const group = sectionOf(state, section);
      for (const [key, value] of Object.entries(changes)) {
        assert.ok(Object.hasOwn(group, key), 'unknown input ' + section + '.' + key);
        group[key] = value;
      }
    }
    const fields = Object.keys(before);
    assert.ok(fields.length && flag && Object.keys(required).length, 'empty single-answer case');
    assert.deepEqual(Object.keys(after).sort(), fields.sort());
    assert.notDeepEqual(before, after, 'an incomplete result must differ');
    function check(data, path, expected) {
      for (const [side, engine, input, adapt] of [
        ['HTML', html, data, toResult],
        ['Svelte', svelte, toSvelte(structuredClone(data)), svelteResult],
      ]) {
        const label = [persona, side, path].join(' ');
        const output = grade(engine, doc, { ...base, state: input, clock: base.clock || doc.clock });
        const result = adapt(output.result);
        for (const key of fields) {
          const value = readPath(result, key, label + ' missing output');
          assert.equal(value, expected[key], label + ' ' + key + ' = ' + JSON.stringify(value));
        }
        assert.equal(Object.hasOwn(substance({ ...output, result }).flags, flag), expected === after, label + ' ' + flag);
      }
    }
    check(state, 'before clearing', before);
    for (const [section, keys] of Object.entries(required)) {
      assert.ok(Array.isArray(keys) && keys.length && new Set(keys).size === keys.length, section);
      for (const key of keys) {
        const data = structuredClone(state);
        const group = sectionOf(data, section);
        const value = Object.hasOwn(group, key) ? group[key] : undefined;
        const path = section + '.' + key;
        assert.ok(typeof value === 'number' || (typeof value === 'string' && value !== ''), path + ' is unanswered');
        group[key] = typeof value === 'number' ? null : '';
        check(data, path, after);
        checked++;
      }
    }
  }
  return checked;
};
