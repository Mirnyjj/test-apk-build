# Garage Link

Android companion app for a car head unit. The phone is the Wi-Fi access point and telemetry dashboard; a companion agent on the head unit reads the CAN adapter and sends read-only telemetry over the local network.

## Current status

Initial UI scaffold. Dashboard currently uses demo telemetry. Wi-Fi transport and the head-unit agent are not implemented yet.

## Architecture

```
Car ECUs -> CAN decoder -> Android head-unit agent
                               |
                         local Wi-Fi
                               |
                    Phone app / telemetry API
                               |
                         live dashboard
```

The phone hotspot must be enabled in Android settings. The head unit joins that hotspot. The phone app will expose a local endpoint; the head-unit agent will POST telemetry to it. No cloud, SIM card, or internet connection is required for local telemetry.

## Telemetry protocol (planned)

- Transport: HTTP over the phone's local hotspot network.
- Endpoint: `POST /api/v1/telemetry`
- Content-Type: `application/json`
- Payload includes device ID, timestamp, and read-only vehicle signals.
- Pairing uses a one-time pairing code; never accept arbitrary commands for vehicle control.

Example payload:

```json
{
  "deviceId": "head-unit-01",
  "timestamp": "2026-12-11T12:00:00.000Z",
  "signals": {
    "speedKph": 64,
    "rpm": 2180,
    "coolantC": 89,
    "batteryV": 14.2
  }
}
```

## Development

Requires Node.js 22.13+.

```bash
npm install
npx expo start
```

## APK

The repository includes a GitHub Actions workflow that prebuilds Android and runs a release Gradle build. The APK is uploaded as a workflow artifact.
