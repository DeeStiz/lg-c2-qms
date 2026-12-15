# Contributing to LG C2 QMS

You can help by reporting playback results, improving the guide or submitting a fix. Only [@DeeStiz](https://github.com/DeeStiz) merges pull requests into `main`.

## Report a playback result

Open an issue for a new setup or a reproducible problem. Reports from any QMS-capable HDMI source are welcome. Include the following details where available.

- TV model, platform, firmware and HDMI input.
- Source model, software version, playback app and any switch, receiver or soundbar in the HDMI path.
- Starting and ending frame rates, resolution and dynamic range. Record what you requested and what the receiver actually reported.
- Steps to reproduce, what happened to the picture and audio, and whether it happens again. Mention any relevant standby, wake or rollback results.

A saved QMS flag alone cannot establish that playback switched refresh rates. Label observations separately from measurements. Limit new [compatibility claims](docs/COMPATIBILITY.md) to the hardware and firmware you tested. Leave unknowns open.

Read the [privacy guide](docs/PRIVACY.md) before posting. Redact network addresses, serial numbers, account details, credentials and personal paths from text and screenshots. Leave out raw logs, EDID dumps and backup files. Review every commit in your branch for private information.

## Submit a change

1. Fork this repository and create a branch from the latest upstream `main`.
2. Keep the pull request focused on one change. Follow the existing CommonJS style and keep TV code compatible with Node.js 16.20.2. Use the built-in modules and preserve the CLI’s explicit confirmations, original backup and readback checks.
3. Add a regression test for changes to behavior. The fixtures in [tests/control.test.js](tests/control.test.js) simulate the TV configuration service, so you can run them without a TV.
4. Run the checks below. Open a pull request against `main` with a short explanation, the results and any limits on what you tested. Include physical evidence if you’re adding a supported setup.

## Run the checks

From the repository root on your computer, use Node.js 22 or newer.

```sh
node --check qmsctl.js
node --test tests/*.test.js
node scripts/privacy-check.js
```

The privacy check looks for common patterns in local files. Review your diff and commit history as well. If you choose to test changes on a TV, read the [setup precautions](README.md#before-you-start) and [rollback guide](docs/ROLLBACK.md) first.
