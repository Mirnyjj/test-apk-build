# Wi-Fi telemetry protocol v1

## Network topology

1. Enable the phone's Android Wi-Fi hotspot manually.
2. Connect the head unit to that hotspot.
3. The phone app starts a local telemetry receiver (native Android service; planned).
4. The head-unit companion agent discovers or receives the phone receiver address and sends telemetry packets.
5. The phone dashboard renders the latest valid packet.

No internet access is required. Do not assume the hotspot gateway is always `192.168.43.1`; the receiver address must be discovered or shown in the app.

## HTTP API

`POST /api/v1/telemetry`

Headers:
- `Content-Type: application/json`
- `X-Garage-Link-Token: <pairing-token>`

Body:

```json
{
  "protocolVersion": 1,
  "deviceId": "head-unit-01",
  "timestamp": "2026-12-11T12:00:00.000Z",
  "signals": {
    "speedKph": 64,
    "rpm": 2180,
    "coolantC": 89,
    "batteryV": 14.2,
    "fuelPercent": 72,
    "engineLoadPercent": 31,
    "dtcCodes": []
  }
}
```

The receiver validates the payload and rejects unknown protocol versions, invalid timestamps, and out-of-range values. The sender should transmit only when a value changes or at a reasonable interval (for example, 1–2 Hz).

## Safety and security

- Read-only telemetry. No endpoint for sending CAN frames or controlling vehicle systems.
- Pair devices with a random one-time code and rotate the session token after pairing.
- Bind the receiver only to the local Wi-Fi interface where possible.
- Do not expose the receiver to the public internet.
- Drop stale telemetry and show its last-received timestamp.
- Buffer a small amount of data on the head unit during temporary Wi-Fi interruptions.
