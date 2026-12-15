# Evidence and limitations

## HDMI source compatibility

The CLI configures the TV independently of the connected device. You can use the same TV settings with any streaming box or other HDMI source that supports [Quick Media Switching](https://www.hdmi.org/spec2sub/quickmediaswitching). For a useful comparison, [test playback](../README.md#5-check-playback) with only the frame rate changing.

## Tested setup

- LG OLED77C2PUA, O22A2/O22 platform.
- Firmware 33.31.68; software 10.3.1-3006.
- Apple TV 4K source on HDMI 1.

These are product/model versions, not unique device identifiers. The configuration flag is global. The Apple TV 4K on HDMI 1 is the only source and input combination measured here. Firmware and hardware differences may change behavior.

## Observed

After enabling the capability and a normal reboot, the receiver advertised QMS and reported active QMS at 23.976, 24, 50, 59.94, and 60 Hz during source testing. Requested 25/29.97/30 fps modes produced doubled outputs in the tested source. Receiver status was compared with the requested rate; source requests alone were not counted as support.

47.952 and 48 Hz were not achieved: the source selected 59.94/60 Hz. A temporary 4K48 EDID experiment did not change that and was completely rolled back. That result does not prove a panel hardware limitation. This repository does not include that experiment or EDID overrides.

One-second receiver samples cannot exclude brief blackouts. Audio/eARC, repeated standby/wake, dynamic-range changes, and broader compatibility are not certified.

## Daily use and owner testing

On December 15, 2026, the owner reported daily and overnight use since November 14, including HDMI input switching. The owner also confirmed testing the packaged enable and restore sequence, standby and wake without diagnostics, source reconnections, video format transitions, soundbar/eARC audio and recovery. These are owner reports for this setup. No per-transition timings or additional per-port measurements were supplied.

### Earlier status check

On November 21, 2026, the owner confirmed the setup above and reported roughly two weeks of normal use without issues, including daily HDMI input switching. The packaged status command ran on the TV's Node.js 16.20.2 runtime and confirmed that the configured QMS flag was enabled. HDMI 1 reported active QMS with a 50 Hz Next TFR. The packaged CLI's original-state backup was absent. The development monitor boot hook was present, so that status check alone could not establish standby behavior without diagnostics.

## Standby/cycling incident

After testing, the user reported black-screen/Home-Screen/VRR-banner cycling. The separate diagnostic app was still present as a process. After it was terminated, the user confirmed a steady picture and repeated receiver samples were stable. This is an association, not proof of causation.

Retained power logs show standby, then suspend, followed by a wake the following morning attributed to HDMI-CEC. CEC logs identify Apple TV Active Source activity at the wake. The logs support overnight suspension but do not explain why the source became active or exclude all interactions with QMS. The diagnostic app and monitor are not included in this package.

The owner later confirmed testing for cycling as part of the [release checklist](RELEASE-GATES.md). The original cause remains undetermined.
