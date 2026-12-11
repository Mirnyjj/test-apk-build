# Garage Link

Android app for a car head unit + phone telemetry dashboard. The phone hosts a local TCP receiver; the head unit connects over the phone's Wi-Fi hotspot and sends read-only vehicle telemetry.

## Current implementation

- Phone app starts a TCP receiver on port `8765`.
- The Wi-Fi screen displays the phone IP address and a cryptographically generated pairing token.
- Incoming NDJSON messages are authenticated and validated.
- Dashboard shows only values received from the head unit. Missing signals and disconnected state are not replaced with demo values.
- The receiver marks telemetry offline when no valid packet has arrived for five seconds.

## Architecture

```
Car ECUs -> CAN decoder -> head-unit CAN adapter -> head-unit sender
                                                    |
                                               local Wi-Fi
                                                    |
Phone hotspot -> Garage Link TCP receiver -> telemetry dashboard
```

The phone hotspot must be enabled manually in Android settings. The head unit joins that hotspot. No cloud, SIM card, Bluetooth, or internet connection is required for local telemetry.

## Local protocol

- TCP port: `8765`
- Encoding: UTF-8
- Framing: one JSON object per line (NDJSON)
- Envelope: `{ "token": "...", "packet": { ... } }`
- Packet schema and acknowledgements: [docs/wifi-protocol.md](docs/wifi-protocol.md)

## Head-unit CAN integration

The head-unit sender and CAN adapter are separate from the phone receiver. The actual CAN adapter cannot be implemented reliably until the head-unit model and CANBUS decoder interface are identified. Android Auto is not a CAN data source.

## Development

Requires Node.js 22.13+.

```bash
npm install
npx expo install --check
npm run typecheck
npx expo prebuild --platform android
```

## APK

GitHub Actions builds a release APK and uploads it as an artifact when the workflow succeeds. A successful build has not yet been confirmed.
