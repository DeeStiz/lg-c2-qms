# Release checklist

This checklist covers the rooted OLED77C2PUA on firmware 33.31.68 with an Apple TV 4K. The owner confirmed on December 15, 2026 that they had exercised the hardware checks below and used the setup daily and overnight since November 14. See [compatibility evidence](COMPATIBILITY.md) for measured rates and the earlier cycling incident.

## Owner-reported hardware testing

- [x] Exercise the packaged CLI on the TV, including status, backup, enable, readback, normal reboot and restore.
- [x] Check overnight standby without a diagnostic app or connected diagnostic client.
- [x] Repeat standby, wake, HDMI input switching and source reconnection.
- [x] Test SDR, HDR and Dolby Vision transitions and soundbar/eARC audio.
- [x] Check recovery when source output or network access is unavailable.

The owner also reports testing for display cycling. The original incident stopped after the diagnostic app closed. Its cause remains undetermined. If it recurs, record the conditions and compare with QMS disabled using a supervised normal reboot. Never restart system services to reload the setting.

## Before publishing a build

- [x] Separate the CLI from the test app, monitor, boot hooks and EDID experiments.
- [x] Review the source and history for private identifiers. The December 15 review through `2bb4229` also covered GitHub reports, releases, Actions logs and artifacts.
- [ ] Recheck the final publication commit and any new attachments or reports immediately before changing visibility or publishing a release.

Keep owner reports separate from receiver measurements. A successful build, configuration readback or EDID flag alone cannot establish playback behavior. Additional models and firmware need their own physical results. Neither 47.952 nor 48 Hz was demonstrated.
