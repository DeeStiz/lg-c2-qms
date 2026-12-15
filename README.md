# Quick Media Switching on rooted LG C2 TVs

When you start a 24 fps movie from a 60 Hz menu, the TV can briefly go black as it changes refresh rates. [HDMI Quick Media Switching (QMS)](https://www.hdmi.org/spec2sub/quickmediaswitching) can reduce that interruption when only the frame rate changes.

`qmsctl.js` enables the existing `profile.hdmi.supportQmsVrr` setting through LG’s local configuration service. It leaves firmware and EDID bytes untouched. It installs no background process, network listener, telemetry or boot hook.

The same TV setup applies to **any streaming box, media player or other HDMI source that supports QMS**. Apple TV 4K is the example we tested.

**Unofficial and experimental.** The owner reports daily and overnight use since November 14, 2026, on one rooted **OLED77C2PUA** (O22A2/O22, firmware **33.31.68**) with an Apple TV 4K. Direct receiver measurements cover HDMI 1. See [what was tested](docs/COMPATIBILITY.md) and the [release checklist](docs/RELEASE-GATES.md).

## Before you start

- **Confirm your TV model and platform independently.** The CLI looks for an O22 profile before enabling or disabling QMS. Other products can have the same file. Don't assume this works on other firmware, B/G models or newer C models.
- **Start with an already-rooted TV.** You need a working root shell, Node.js and `/usr/bin/luna-send`. Developer Mode alone is insufficient. The packaged status command ran on the TV’s Node.js 16.20.2.
- **Check your source.** Look for Quick Media Switching (QMS) in the specifications for your exact model. VRR support alone doesn't confirm QMS. An HDMI switch or receiver in the path can affect the formats the source sees.
- **Verify how you'll recover** if HDMI output or network access fails. Read [rollback instructions](docs/ROLLBACK.md) first. There is **no automatic rollback timer**. Stop if you can't get back into the TV.

### Starting with a stock TV?

This tool assumes you already have root access. Root installation and firmware downgrades are outside its scope. [webOS Brew](https://github.com/webosbrew) maintains community projects for LG TVs, including [Device Manager for webOS TV](https://github.com/webosbrew/dev-manager-desktop) for managing an already accessible TV. These are independent projects. A successful connection alone doesn't establish root access.

## 1. Copy the tool to the TV

**On your computer**, choose **Code → Download ZIP** on GitHub and extract it, or use a local checkout. Keep an off-TV copy for recovery. Using your existing secure file transfer connection, copy `qmsctl.js` and the entire `lib` folder into the same directory on the TV. Preserve this layout.

```text
lg-c2-qms/
├── qmsctl.js
└── lib/
    └── control.js
```

No package installation is needed. **Run the setup and restore commands on the TV** from that directory in your existing root shell.

## 2. Check the current setting

```sh
node qmsctl.js status
```

Look for `Configured supportQmsVrr: false` or `Configured supportQmsVrr: true`. Record that value. This command only reads the setting.

- **False** — continue to enable QMS.
- **True** — skip enablement. If the change is still awaiting a reboot, perform a normal TV reboot before source setup. If you need to undo an earlier change, read [rollback for existing installations](docs/ROLLBACK.md) first. Running enable now could save `true` as your original value.
- **Error** — stop and [troubleshoot](#troubleshooting) before making changes.

## 3. Enable QMS and reboot

```sh
node qmsctl.js enable --confirm-lg-c2-o22 --accept-experimental
```

On first enable, the CLI saves the original boolean in `/var/lib/webosbrew/lg-c2-qms/original.json` before writing. Later runs keep the first backup.

Look for `Configured supportQmsVrr: true` and `Changed and verified.` If the value already matches, the CLI skips the write. After a verified change, perform a **normal TV reboot** while you're there, then run `node qmsctl.js status` again. The tool never reboots the TV for you.

**Never restart `configd` or `sam` to apply the setting.** Doing so stopped dependent audio and video services during development.

## 4. Set up your HDMI source

Check the video settings on your streaming box or player. Enable frame rate matching and QMS where those controls are available. Choose a playback app that can switch the output refresh rate to match the video. The TV setting can't add QMS to a source that lacks it.

### Example using [Apple TV 4K (3rd generation)](https://support.apple.com/en-us/111839)

1. Open **Settings → Video and Audio → Match Content**.
2. Turn on **Match Frame Rate** and **Quick Media Switching (QMS)** when available.
3. If offered, select **Optimize QMS** and confirm with **OK** to keep chroma consistent across refresh rates.

**Match Dynamic Range** is a separate choice. A switch between SDR, HDR and Dolby Vision can still interrupt the picture. See [Apple’s video settings](https://support.apple.com/guide/tv/change-video-settings-atvb553e7afe/tvos) and [frame rate matching guide](https://support.apple.com/en-us/102277).

## 5. Check playback

Start from a 60 Hz menu and play a known 24 fps title in an app that supports frame rate matching. Keep resolution and dynamic range the same. Return to the menu and repeat. Watch for a blank screen and check that audio continues normally.

If your equipment exposes live HDMI diagnostics, check for active QMS and a refresh rate change to 23.976 or 24 Hz, then back to 60 Hz. A smooth picture alone can also mean the source stayed at 60 Hz. The CLI reports the **saved setting**. It cannot tell whether the HDMI stack loaded it or QMS engaged during playback.

## Restore the saved setting

```sh
node qmsctl.js restore --accept-experimental
node qmsctl.js status
```

After a successful restore, check that the result matches your saved original. If the command fails or the value differs, stop before rebooting and see [troubleshooting](#troubleshooting). After a verified change, perform a normal TV reboot and recheck playback. Removing the program alone leaves the setting in place.

Restore keeps the backup. If it contains `true`, QMS stays enabled. Restoring `false` leaves an explicit false override in the database. For a missing backup or a verified earlier disabled baseline, follow the [rollback guide](docs/ROLLBACK.md).

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Cannot find module `./lib/control` | Verify the directory layout above and copy the full `lib` folder again. |
| Root access, runtime or O22 profile check fails | Stop. Confirm the shell, runtime, model and platform before continuing. |
| QMS doesn't engage during playback | Confirm that the source supports QMS, the TV has rebooted and the app switches refresh rates. Try a direct HDMI connection to isolate any intervening receiver or switch. |
| Brief blackout or unexpected refresh rate | Compare content with matching resolution, dynamic range and chroma. Some sources double 25 and 30 fps to 50 and 60 Hz. |
| Timeout, rejected write or readback mismatch | State may be uncertain. Run status and inspect the result before retrying or rebooting. |
| Operation locked after interruption | First confirm no `qmsctl.js` process is running. Only then use `rmdir /var/lib/webosbrew/lg-c2-qms/operation.lock` to remove the empty lock directory. Preserve `original.json`. |

When reporting an issue, include the model, firmware, HDMI path and requested and observed rates. [Remove private identifiers](docs/PRIVACY.md) and leave out raw household logs.

## Development

See [Contributing](CONTRIBUTING.md) to report results from a new HDMI source or submit a change.

Run the host checks with Node.js 22 or newer.

```sh
node --test tests/*.test.js
node scripts/privacy-check.js
node --check qmsctl.js
```

Tests use a fake configuration service to exercise validation, backup preservation, repeated operations, failed writes and restore behavior. Physical observations are recorded separately in [compatibility evidence](docs/COMPATIBILITY.md).
