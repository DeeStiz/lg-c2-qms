#!/usr/bin/env node
'use strict';
var fs = require('fs');
var child = require('child_process');
var control = require('./lib/control');
var action = process.argv[2];
var args = process.argv.slice(3);
var base = '/var/lib/webosbrew/lg-c2-qms';
var backup = base + '/original.json';
var lock = base + '/operation.lock';
var locked = false;

function usage() {
  console.log('Usage: node qmsctl.js status');
  console.log('       node qmsctl.js enable --confirm-lg-c2-o22 --accept-experimental');
  console.log('       node qmsctl.js restore --accept-experimental');
  console.log('       node qmsctl.js disable --confirm-lg-c2-o22 --confirm-disabled-baseline --accept-experimental');
  console.log('Run locally on the rooted TV. No reboot, wake, CEC, EDID write, or service restart is performed.');
}

// Keep luna-send stdin open: EOF can make it exit before the hub replies.
function luna(method, payload) {
  return new Promise(function(resolve, reject) {
    var proc = child.spawn('/usr/bin/luna-send', ['-w', '3000', '-n', '1', '-f',
      'luna://com.webos.service.config/' + method, JSON.stringify(payload)],
      { stdio: ['pipe', 'pipe', 'pipe'] });
    var output = '', errors = '', timedOut = false;
    proc.stdin.on('error', function() {});
    var release = setTimeout(function() { proc.stdin.end(); }, 4000);
    var deadline = setTimeout(function() { timedOut = true; proc.kill('SIGKILL'); }, 6000);
    proc.stdout.on('data', function(data) { output += data.toString(); });
    proc.stderr.on('data', function(data) { errors += data.toString(); });
    proc.on('error', function(error) { clearTimeout(release); clearTimeout(deadline); reject(error); });
    proc.on('close', function(code) {
      clearTimeout(release); clearTimeout(deadline);
      if (timedOut || code !== 0) return reject(new Error('Configuration call failed or timed out; state may be uncertain. ' + errors.trim()));
      try { resolve(JSON.parse(output)); } catch (_) { reject(new Error('Configuration service returned invalid JSON.')); }
    });
  });
}

async function main() {
  if (action === '--help' || action === 'help' || !action) return usage();
  var required = {
    status: [],
    enable: ['--confirm-lg-c2-o22', '--accept-experimental'],
    restore: ['--accept-experimental'],
    disable: ['--confirm-lg-c2-o22', '--confirm-disabled-baseline', '--accept-experimental']
  };
  if (!Object.prototype.hasOwnProperty.call(required, action)) throw new Error('Unknown action. Use --help.');
  var allowed = required[action];
  if (args.some(function(a) { return allowed.indexOf(a) < 0; })) throw new Error('Unexpected argument. Use --help.');
  if (action !== 'status' && allowed.some(function(a) { return args.indexOf(a) < 0; })) {
    throw new Error('Required explicit confirmation missing. Read README.md, then use --help.');
  }
  if (process.platform !== 'linux' || !fs.existsSync('/usr/bin/luna-send')) throw new Error('Run this on the rooted webOS TV.');
  if (!process.getuid || process.getuid() !== 0) throw new Error('Root access is required.');
  if ((action === 'enable' || action === 'disable') && !fs.existsSync('/etc/configd/layers/product/default/o22/profile.json')) {
    throw new Error('Expected O22 profile missing; unsupported installation.');
  }
  // The profile file can exist on other products. Explicit model confirmation is
  // still required; this existence check is NOT automatic model identification.
  if (action !== 'status') {
    if (!fs.existsSync(base)) fs.mkdirSync(base, { mode: 448 });
    fs.mkdirSync(lock, { mode: 448 });
    locked = true;
  }
  var result = await control.run(action, {
    get: function() { return luna('getConfigs', { configNames: ['profile.hdmi'] }); },
    set: function(value) { return luna('setConfigs', { configs: { 'profile.hdmi': { supportQmsVrr: value } } }); },
    load: function() { return fs.existsSync(backup) ? JSON.parse(fs.readFileSync(backup, 'utf8')) : null; },
    save: function(value) {
      var fd = fs.openSync(backup, 'wx', 384);
      try { fs.writeFileSync(fd, JSON.stringify(value) + '\n'); fs.fsyncSync(fd); }
      finally { fs.closeSync(fd); }
    }
  });
  console.log('Configured supportQmsVrr: ' + result.flag);
  if (action !== 'status') {
    console.log(result.changed ? 'Changed and verified. A normal TV reboot is needed to reload the HDMI profile.' :
      'Configured value already matches. This does not establish the currently loaded HDMI profile.');
    console.log('No reboot was requested. Never restart configd or sam to reload this setting.');
    console.log(action === 'disable' ? 'Explicit disabled value selected. Saved original state was left alone.' :
      'Original value backup: ' + backup);
  }
  console.log('A configured flag alone does not prove active QMS or seamless playback.');
}

main().catch(function(error) {
  console.error('Error: ' + error.message);
  process.exitCode = 1;
}).then(function() {
  if (locked) fs.rmdirSync(lock);
});
