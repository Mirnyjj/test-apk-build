import { useEffect, useState } from "react";
import * as Crypto from "expo-crypto";
import { NetworkInfo } from "react-native-network-info";
import { startTelemetryReceiver, type TelemetryReceiver } from "./receiver";
import type { TelemetryPacket } from "../domain/telemetry";

type ReceiverState = "starting" | "ready" | "error";

function createToken(): string {
  return Array.from(Crypto.getRandomBytes(16), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function useTelemetryReceiver() {
  const [state, setState] = useState<ReceiverState>("starting");
  const [ipAddress, setIpAddress] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [packet, setPacket] = useState<TelemetryPacket | null>(null);
  const [lastReceivedAt, setLastReceivedAt] = useState<number | null>(null);
  const [clientConnected, setClientConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clock, setClock] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let receiver: TelemetryReceiver | null = null;
    let cancelled = false;

    const run = async () => {
      try {
        const nextToken = createToken();
        setToken(nextToken);

        const address = await NetworkInfo.getIPV4Address();
        if (!address || address === "0.0.0.0") throw new Error("Не удалось определить IP телефона. Включи точку доступа Wi-Fi и подключи к ней магнитолу.");
        if (cancelled) return;
        setIpAddress(address);
        receiver = await startTelemetryReceiver({
          token: nextToken,
          host: address,
          onPacket: (nextPacket) => {
            setPacket(nextPacket);
            setLastReceivedAt(Date.now());
          },
          onClientChange: setClientConnected,
        });
        if (!cancelled) setState("ready");
        else receiver.close();
      } catch (cause) {
        if (!cancelled) {
          setState("error");
          setError(cause instanceof Error ? cause.message : "Не удалось запустить приёмник");
        }
      }
    };

    run();
    return () => {
      cancelled = true;
      receiver?.close();
    };
  }, []);

  const connected = lastReceivedAt !== null && clock - lastReceivedAt < 5000;
  return {
    state,
    ipAddress,
    port: 8765,
    token,
    packet,
    lastReceivedAt,
    clientConnected,
    connected,
    error,
  };
}
