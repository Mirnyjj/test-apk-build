export type VehicleSignals = {
  speedKph?: number;
  rpm?: number;
  coolantC?: number;
  batteryV?: number;
  fuelPercent?: number;
  engineLoadPercent?: number;
  intakeAirC?: number;
  dtcCodes?: string[];
};

export type TelemetryPacket = {
  protocolVersion: 1;
  deviceId: string;
  timestamp: string;
  signals: VehicleSignals;
};

export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "stale";

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

export function parseTelemetryPacket(input: unknown): TelemetryPacket | null {
  if (!input || typeof input !== "object") return null;

  const packet = input as Record<string, unknown>;
  if (packet.protocolVersion !== 1) return null;
  if (typeof packet.deviceId !== "string" || packet.deviceId.length < 1 || packet.deviceId.length > 80) return null;
  if (typeof packet.timestamp !== "string" || Number.isNaN(Date.parse(packet.timestamp))) return null;
  if (!packet.signals || typeof packet.signals !== "object") return null;

  const raw = packet.signals as Record<string, unknown>;
  const signals: VehicleSignals = {};

  const ranges: Record<string, [number, number]> = {
    speedKph: [0, 400],
    rpm: [0, 12000],
    coolantC: [-40, 200],
    batteryV: [0, 30],
    fuelPercent: [0, 100],
    engineLoadPercent: [0, 100],
    intakeAirC: [-40, 200],
  };

  for (const [key, [min, max]] of Object.entries(ranges)) {
    const value = raw[key];
    if (value === undefined) continue;
    if (!isFiniteNumber(value) || value < min || value > max) return null;
    signals[key as keyof Omit<VehicleSignals, "dtcCodes">] = value;
  }

  if (raw.dtcCodes !== undefined) {
    if (!Array.isArray(raw.dtcCodes) || raw.dtcCodes.length > 100) return null;
    if (!raw.dtcCodes.every((code) => typeof code === "string" && code.length <= 16)) return null;
    signals.dtcCodes = raw.dtcCodes;
  }

  return {
    protocolVersion: 1,
    deviceId: packet.deviceId,
    timestamp: packet.timestamp,
    signals,
  };
}
