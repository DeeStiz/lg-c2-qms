# Release gates

Status: owner-reported daily-use validation on one rooted OLED77C2PUA running firmware 33.31.68 with an Apple TV 4K. Public stable-release checks remain open.

- [x] Publishable source assembled without private device/network identifiers or raw logs.
- [x] Minimal tool separated from test app, monitor, boot hooks, and EDID experiments.
- [x] Record roughly two weeks of trouble-free daily use and daily HDMI input switching on the documented setup.
- [x] Verify the packaged CLI can read status on the TV's installed Node.js runtime.
- [ ] Validate this exact packaged CLI on the documented firmware, including original-state backup, enable, readback, reboot, and restore.
- [ ] Observe normal overnight standby with no diagnostic app or connected diagnostic client; inspect logs afterward without polling the sleeping TV.
- [ ] Repeat supervised standby/wake and source reconnects.
- [ ] Validate SDR/HDR/Dolby Vision transitions and soundbar/eARC audio.
- [ ] Resolve or reproduce the observed display-cycling incident. Compare with QMS disabled if it recurs, using a supervised normal reboot rather than service restarts.
- [ ] Validate recovery when source output or network access is unavailable.
- [ ] Audit identifiers again immediately before public publication, including Git history, attachments, and issue reports.

Do not mark a gate complete based solely on a successful build, API response, or EDID flag. Expand the compatibility list only with model/firmware-specific physical results. Do not claim 47.952/48 Hz support based on VRR capability or enum names.
