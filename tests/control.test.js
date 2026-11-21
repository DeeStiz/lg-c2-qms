'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { run } = require('../lib/control');
function fixture(value, original = null) {
  const state = { value, original, writes: [], saves: 0 };
  const io = {
    get: async () => ({ returnValue: true, configs: { 'profile.hdmi': { supportQmsVrr: state.value } } }),
    set: async target => { state.writes.push(target); state.value = target; return { returnValue: true }; },
    load: () => state.original,
    save: data => { state.saves++; state.original = data; }
  };
  return { state, io };
}
test('status never writes or creates a backup', async () => {
  const { state, io } = fixture(false);
  assert.equal((await run('status', io)).flag, false);
  assert.deepEqual(state.writes, []); assert.equal(state.saves, 0);
});
test('enable is idempotent and restore retains the initial false value', async () => {
  const { state, io } = fixture(false);
  await run('enable', io); await run('enable', io); await run('restore', io);
  assert.deepEqual(state.writes, [true, false]); assert.equal(state.saves, 1);
});
test('an already enabled device is restored to true, never guessed false', async () => {
  const { state, io } = fixture(true);
  await run('enable', io); await run('restore', io);
  assert.equal(state.original.supportQmsVrr, true); assert.deepEqual(state.writes, []);
});
test('missing or corrupt backup blocks restore without writes', async () => {
  for (const original of [null, {}, { version: 1, supportQmsVrr: 'false' }]) {
    const { state, io } = fixture(true, original);
    await assert.rejects(run('restore', io), /backup/); assert.deepEqual(state.writes, []);
  }
});
test('explicit disable works without a backup and is idempotent', async () => {
  const { state, io } = fixture(true);
  io.load = () => { throw new Error('disable must not consult the backup'); };
  assert.deepEqual(await run('disable', io), { flag: false, changed: true });
  assert.deepEqual(await run('disable', io), { flag: false, changed: false });
  assert.deepEqual(state.writes, [false]);
  assert.equal(state.saves, 0);
});
test('explicit disable preserves a saved true baseline for later restore', async () => {
  const original = { version: 1, supportQmsVrr: true };
  const { state, io } = fixture(true, original);
  await run('disable', io);
  await run('restore', io);
  assert.deepEqual(state.writes, [false, true]);
  assert.equal(state.original, original);
  assert.equal(state.saves, 0);
});
test('backup failure blocks enablement', async () => {
  const { state, io } = fixture(false);
  io.save = () => { throw new Error('disk full'); };
  await assert.rejects(run('enable', io), /disk full/); assert.deepEqual(state.writes, []);
});
test('invalid API response blocks writes', async () => {
  const { state, io } = fixture(false);
  io.get = async () => ({ returnValue: false });
  await assert.rejects(run('enable', io), /verified boolean/); assert.deepEqual(state.writes, []);
});
test('rejected writes and mismatched readback are errors', async () => {
  const f = fixture(false); f.io.set = async () => ({ returnValue: false });
  await assert.rejects(run('enable', f.io), /rejected/);
  f.io.set = async () => ({ returnValue: true });
  await assert.rejects(run('enable', f.io), /Readback mismatch/);
  const d = fixture(true);
  d.io.set = async () => ({ returnValue: true });
  await assert.rejects(run('disable', d.io), /Readback mismatch/);
});
