# Evidence and limitations

## Development setup

- LG OLED77C2PUA, O22A2/O22 platform.
- Firmware 33.31.68; software 10.3.1-3006.
- Apple TV 4K source on HDMI 1.

These are product/model versions, not unique device identifiers. Only this setup has direct development evidence. Firmware and hardware differences may change behavior.

## Observed

After enabling the capability and a normal reboot, the receiver advertised QMS and reported active QMS at 23.976, 24, 50, 59.94, and 60 Hz during source testing. Requested 25/29.97/30 fps modes produced doubled outputs in the tested source. Receiver status was compared with the requested rate; source requests alone were not counted as support.

47.952 and 48 Hz were not achieved: the source selected 59.94/60 Hz. A temporary 4K48 EDID experiment did not change that and was completely rolled back. That result does not prove a panel hardware limitation. This repository does not include that experiment or EDID overrides.

One-second receiver samples cannot exclude brief blackouts. Audio/eARC, repeated standby/wake, dynamic-range changes, and broader compatibility are not certified.

## Daily use

On November 21, 2026, the owner confirmed the setup above and reported roughly two weeks of normal use without issues, including daily HDMI input switching. The packaged status command ran on the TV's Node.js 16.20.2 runtime and confirmed that the configured QMS flag was enabled. HDMI 1 reported active QMS with a 50 Hz Next TFR. The packaged CLI's original-state backup was absent. The development monitor boot hook was present, so standby without diagnostics remains an open check.

## Standby/cycling incident

After testing, the user reported black-screen/Home-Screen/VRR-banner cycling. The separate diagnostic app was still present as a process. After it was terminated, the user confirmed a steady picture and repeated receiver samples were stable. This is an association, not proof of causation.

Retained power logs show standby, then suspend, followed by a wake the following morning attributed to HDMI-CEC. CEC logs identify Apple TV Active Source activity at the wake. The logs support overnight suspension but do not explain why the source became active or exclude all interactions with QMS. The diagnostic app and monitor are not included in this package.

The packaged CLI implements the configuration method used during development. Physical enable and rollback testing with that package remains open in the [release gates](RELEASE-GATES.md).
