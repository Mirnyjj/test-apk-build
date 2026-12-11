# Garage Link local telemetry protocol v1

## Network topology

1. Enable the phone's Android Wi-Fi hotspot manually.
2. Connect the Android head unit to that hotspot.
3. Keep Garage Link open on the phone. It starts a local TCP receiver on port `8765`.
4. Copy the phone IP address and pairing token from the Wi-Fi screen into the head-unit companion client. The receiver binds to that IP only, not to every network interface.
5. The head-unit client sends one JSON message per line (NDJSON). The phone validates and renders the latest packet.

No internet, SIM card, Bluetooth, or cloud service is required for the local link. Android may suspend the receiver when the app is backgrounded; background/foreground-service support is a later native Android task.

## TCP message

Connect to `<phone-ip>:8765`. Send UTF-8 JSON followed by a newline:

```json
{
  "token": "<pairing-token-shown-in-phone-app>",
  "packet": {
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
}
```

The receiver responds with a newline-terminated JSON acknowledgement:
- `{"ok":true,"receivedAt":"..."}` when accepted.
- `{"ok":false,"error":"unauthorized"}` for a wrong token.
- `{"ok":false,"error":"invalid_packet"}` for invalid telemetry.

The phone validates protocol version, timestamp, signal ranges, and payload size. The UI shows a live state only while a valid packet was received within the last five seconds. Unknown or absent signals remain unavailable; the app does not invent telemetry values.

## Head-unit adapter

The head-unit companion app is a separate component. Its CANBUS integration must be implemented only after identifying the CAN decoder and the vendor's exposed interface (broadcast intent, SDK/service, serial interface, or documented API). Android Auto is not used as a CAN data source.

## Safety and security

- Read-only telemetry. No endpoint for sending CAN frames or controlling vehicle systems.
- Pairing token is generated on the phone and must be copied to the head-unit client.
- The receiver listens on the local network interface; do not expose port 8765 to the public internet.
- Drop stale telemetry and show no live values when packets stop arriving.
