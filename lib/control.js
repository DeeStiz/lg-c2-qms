'use strict';

// Keep the device-facing code compatible with the Node runtime bundled by webOS.
function flag(response) {
  if (!response || response.returnValue !== true || !response.configs ||
      !response.configs['profile.hdmi'] ||
      typeof response.configs['profile.hdmi'].supportQmsVrr !== 'boolean') {
    throw new Error('Configuration response did not contain a verified boolean QMS flag.');
  }
  return response.configs['profile.hdmi'].supportQmsVrr;
}

async function run(action, io) {
  var current = flag(await io.get());
  if (action === 'status') return { flag: current, changed: false };
  if (action !== 'enable' && action !== 'restore') throw new Error('Unknown action.');
  var original = io.load();
  if (action === 'enable' && original === null) {
    // Persist before any mutation. A failed backup must prevent enablement.
    io.save({ version: 1, supportQmsVrr: current });
    original = io.load();
  }
  if (!original || original.version !== 1 || typeof original.supportQmsVrr !== 'boolean') {
    throw new Error('Missing or invalid original-state backup; refusing to guess a restore value.');
  }
  var target = action === 'enable' ? true : original.supportQmsVrr;
  if (current === target) return { flag: current, changed: false };
  var response = await io.set(target);
  if (!response || response.returnValue !== true) throw new Error('Configuration service rejected the change.');
  if (flag(await io.get()) !== target) throw new Error('Readback mismatch. State is uncertain; do not reboot until inspected.');
  return { flag: target, changed: true };
}

module.exports = { flag: flag, run: run };
