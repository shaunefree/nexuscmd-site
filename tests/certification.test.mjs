import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { PAGE } = require('../api/_nn/simulator.js');
const { hub } = require('../api/_nn/assets.js');
const gate = PAGE.match(/<script>([\s\S]*?)<\/script>/)[1];

test('Hub exposes AGM beside Shift Manager and keeps Store Manager planned', () => {
  assert.match(hub, /href="\/nibblenation\/certification\?role=AGM"/);
  assert.match(hub, /href="\/nibblenation\/certification"/);
  assert.match(hub, /Store Manager &mdash; Coming Soon/);
  assert.doesNotMatch(hub, /Assistant General Manager &mdash; Coming Soon/);
});

for (const [query, expected] of [['', ''], ['?role=AGM', '?role=AGM'], ['?role=agm&extra=1', '?role=AGM'], ['?role=SHIFT_MANAGER', '?role=SHIFT_MANAGER'], ['?role=STORE_MANAGER', ''], ['?role=unknown', '']]) {
  test(`release role gate preserves the authorized role: ${query || 'default'}`, () => {
    let actual;
    vm.runInNewContext(gate, { URLSearchParams, location: { pathname: '/nibblenation/certification', search: query }, history: { replaceState: (_state, _title, url) => { actual = url; } } });
    assert.equal(actual, '/nibblenation/certification' + expected);
  });
}
