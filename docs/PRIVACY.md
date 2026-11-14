# Privacy and reports

This repository is assembled from an explicit file allowlist. Household source directories and Git history are not imported. Excluded material includes raw SSH/device logs, EDID binaries, addresses, pairing data, key files, development signing settings, captured screenshots, and personal media.

The CLI does not collect or transmit telemetry. Its local backup stores only a schema version and the original QMS boolean. The local service calls change only the named capability.

Before sharing a report, remove:

- LAN/public IP addresses, MAC addresses, SSIDs, hostnames and personal device names;
- serials, pairing identifiers, UUIDs, account identifiers and credentials;
- local user paths, unrelated logs, and media titles.

Include product model, firmware version, source model, connection topology, requested/observed frame rates, and exact reproduction steps. Product model numbers are useful compatibility data; unit serial numbers are not.

The automated privacy check detects common address and credential formats. It cannot replace human review, particularly for encoded identifiers or free-form logs.
