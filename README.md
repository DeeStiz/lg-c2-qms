# Experimental QMS enablement for rooted LG C2 TVs

Enable the existing `profile.hdmi.supportQmsVrr` capability through LG's configuration service. This project does not patch firmware or write EDID bytes. It is an experimental, narrowly tested workaround, not an LG-supported feature or a stable release.

**Current status:** the owner reports roughly two weeks of trouble-free daily use, including daily HDMI input switching, on a rooted OLED77C2PUA running firmware 33.31.68 with an Apple TV 4K. The packaged rollback and remaining hardware checks are pending. See [compatibility evidence](docs/COMPATIBILITY.md) and [release gates](docs/RELEASE-GATES.md).

## Scope

- Minimal local CLI: read status, enable, restore the saved original boolean, or disable QMS when a disabled baseline is independently verified.
- No network listener, telemetry, boot hook, scheduled job, automatic reboot, or background process is installed.
- No TV address, MAC address, serial number, Apple device identifier, or credentials are included.
- The experimental tvOS app, monitor server, private logs, EDID captures, media clips, and reverse-engineering artifacts are excluded.

## Requirements

- An already-rooted LG C2 using the O22 platform, with working root shell access, Node.js, and `/usr/bin/luna-send`.
- Independently verify the TV model and platform. The CLI checks for an O22 profile file, but this file's presence alone does not identify the current model.
- A recovery route you have already verified. This tool has **no automatic rollback timer**. Do not proceed if losing HDMI output or network access would leave you unable to restore the configuration.
- Do not apply this to B/G models, newer C models, or another firmware merely because a similar profile file exists.

Root installation and firmware downgrading are outside this project's scope.

## Use

Copy `qmsctl.js` and the `lib` directory together to a directory on the TV using your existing secure connection. Run these commands **in the TV's root shell**, not on your computer:

```sh
node qmsctl.js status
node qmsctl.js enable --confirm-lg-c2-o22 --accept-experimental
```

Enablement saves the original boolean at `/var/lib/webosbrew/lg-c2-qms/original.json` before changing it. Repeated enable commands preserve that first backup. If QMS was already enabled before using this tool, the backup is `true`; restore will return to `true`, not undo an earlier tool's change.

After a successful write and readback, perform a **normal TV reboot** during a supervised session to reload the HDMI profile. The script deliberately does not reboot for you. An unchanged configured value does not prove that the running HDMI stack has loaded that value.

**Never restart `configd` or `sam` to apply this setting.** Restarting configuration services caused dependent audio/video services to stop during development.

Use a QMS-capable HDMI source and enable its frame-rate matching/QMS controls. Verify actual playback and receiver status. A `true` configuration flag, EDID advertisement, or QMS banner alone is not evidence of every requested frame rate or blackout-free transitions. Changes of dynamic range or resolution require separate validation.

## Restore

```sh
node qmsctl.js restore --accept-experimental
node qmsctl.js status
```

After verified restoration, perform a normal TV reboot to reload the previous capability value. Restore only changes the QMS boolean through the configuration API; it does not replace the factory database, remove unrelated settings, or delete the saved baseline. Restoring `false` leaves an explicit false override; this is functional rollback, not byte-for-byte restoration of the database.

If the tool reports a timeout, invalid response, or readback mismatch, the resulting state may be uncertain. Inspect status before taking further action. Do not restart system services to recover.

Concurrent mutations are blocked by `/var/lib/webosbrew/lg-c2-qms/operation.lock`. An interrupted process can leave that directory behind. Confirm no `qmsctl.js` process is running before removing the empty lock directory with `rmdir`. Never delete `original.json` to bypass a restore failure.

Removing the copied program does not undo the override. Restore first if you intend to remove enablement.

If QMS was enabled before this CLI was installed and your documented baseline was disabled, see [rollback for existing installations](docs/ROLLBACK.md).

## Development

No third-party runtime dependencies. The packaged status command ran on the tested TV's Node.js 16.20.2 runtime. Device-side enable and rollback verification remains open. Host tests use Node.js 22 or newer:

```sh
node --test tests/*.test.js
node scripts/privacy-check.js
node --check qmsctl.js
```

Host tests verify configuration validation, backup preservation, idempotence, failed writes, and restore behavior using a fake configuration service. They do not prove firmware compatibility, physical display behavior, or overnight reliability.

Please submit model/firmware and reproducible observations rather than raw household logs. See [privacy guidance](docs/PRIVACY.md).
