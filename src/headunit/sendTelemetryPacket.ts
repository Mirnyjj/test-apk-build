import TcpSocket from "react-native-tcp-socket";
import type { TelemetryPacket } from "../domain/telemetry";

type SendOptions = {
  host: string;
  port?: number;
  token: string;
  packet: TelemetryPacket;
  timeoutMs?: number;
};

type Ack = { ok: true; receivedAt: string } | { ok: false; error: string };

export function sendTelemetryPacket({
  host,
  port = 8765,
  token,
  packet,
  timeoutMs = 5000,
}: SendOptions): Promise<Ack> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let responseBuffer = "";
    let socket: ReturnType<typeof TcpSocket.createConnection> | undefined;

    const finish = (error?: Error, ack?: Ack) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      socket?.destroy();
      if (error) reject(error);
      else if (ack) resolve(ack);
      else reject(new Error("Empty receiver response"));
    };

    const timeout = setTimeout(() => finish(new Error("Telemetry receiver timeout")), timeoutMs);
    socket = TcpSocket.createConnection({ host, port, connectTimeout: timeoutMs }, () => {});
    socket.on("connect", () => {
      socket?.write(JSON.stringify({ token, packet }) + "\n");
    });

    socket.on("data", (chunk) => {
      responseBuffer += chunk.toString("utf8");
      const newlineIndex = responseBuffer.indexOf("\n");
      if (newlineIndex === -1) return;
      try {
        const ack = JSON.parse(responseBuffer.slice(0, newlineIndex)) as Ack;
        if (ack.ok) finish(undefined, ack);
        else finish(new Error(ack.error));
      } catch {
        finish(new Error("Invalid receiver response"));
      }
    });

    socket.on("error", (error) => finish(error));
    socket.on("close", () => {
      if (!settled) finish(new Error("Receiver closed connection"));
    });
  });
}
