# Roll back LG C2 QMS enablement

Use the same `qmsctl.js` and `lib` directory described in the [installation guide](../README.md#1-copy-the-tool-to-the-tv). Keep a copy off the TV. Before changing the flag, verify you have a working root shell and a way back into it if HDMI output or network access drops. The package requires Node.js and `/usr/bin/luna-send` on the TV.

Open a root shell in the directory containing `qmsctl.js` on the TV and read the current value.

```sh
node qmsctl.js status
```

Choose **one** path below. If the original state is unknown or the saved backup is corrupt, stop and investigate. Never delete the backup to bypass an error.

## Restore from a saved backup

If this CLI saved the original state before enablement, restore that value. Check the result against your recorded original. After a verified change, follow the reboot and playback checks below.

```sh
node qmsctl.js restore --accept-experimental
node qmsctl.js status
```

## Disable only with a known disabled baseline

If you enabled QMS before using the CLI, your saved baseline may be absent or reflect the already-enabled setting. On a verified rooted LG C2/O22 with an independently documented disabled baseline, set the flag to disabled explicitly. The development OLED77C2PUA on firmware 33.31.68 had that baseline.

```sh
node qmsctl.js disable --confirm-lg-c2-o22 --confirm-disabled-baseline --accept-experimental
node qmsctl.js status
```

The disable command preserves any saved original-state backup. It leaves an explicit false override for `profile.hdmi.supportQmsVrr`.

## Verify either rollback path

After the CLI verifies the expected value, perform a supervised normal TV reboot, read status again, and confirm the intended HDMI source displays video and plays audio. If the write fails or the readback disagrees, inspect status before retrying or rebooting. Never restart `configd` or `sam` to reload this setting.

The CLI has passed host fixture tests for the rollback path. The owner also reported testing the packaged rollback on the [documented TV](COMPATIBILITY.md).
