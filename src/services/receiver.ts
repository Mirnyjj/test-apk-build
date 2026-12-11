import TcpSocket, { type Server, type Socket } from "react-native-tcp-socket";
import { parseTelemetryPacket, type TelemetryPacket } from "../domain/telemetry";

const PORT = 8765;
const MAX_BUFFER_LENGTH = 64 * 1024;

type ReceiverOptions = {
  token: string;
  host: string;
  onPacket: (packet: TelemetryPacket) => void;
  onClientChange?: (connected: boolean) => void;
};

export type TelemetryReceiver = {
  port: number;
  close: () => void;
};

export function startTelemetryReceiver(options: ReceiverOptions): Promise<TelemetryReceiver> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const server: Server = TcpSocket.createServer((socket: Socket) => {
      options.onClientChange?.(true);
      let buffer = "";

      socket.on("data", (chunk) => {
        buffer += chunk.toString("utf8");
        if (buffer.length > MAX_BUFFER_LENGTH) {
          socket.destroy();
          return;
        }

        let newlineIndex = buffer.indexOf("\n");
        while (newlineIndex !== -1) {
          const line = buffer.slice(0, newlineIndex).trim();
          buffer = buffer.slice(newlineIndex + 1);
          newlineIndex = buffer.indexOf("\n");

          if (!line) continue;
          try {
            const message = JSON.parse(line) as { token?: unknown; packet?: unknown };
            if (message.token !== options.token) {
              socket.write(JSON.stringify({ ok: false, error: "unauthorized" }) + "\n");
              socket.destroy();
              return;
            }

            const packet = parseTelemetryPacket(message.packet);
            if (!packet) {
              socket.write(JSON.stringify({ ok: false, error: "invalid_packet" }) + "\n");
              continue;
            }

            options.onPacket(packet);
            socket.write(JSON.stringify({ ok: true, receivedAt: new Date().toISOString() }) + "\n");
          } catch {
            socket.write(JSON.stringify({ ok: false, error: "invalid_json" }) + "\n");
          }
        }
      });

      socket.on("close", () => options.onClientChange?.(false));
      socket.on("error", () => options.onClientChange?.(false));
    });

    server.once("error", (error) => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    });

    server.listen({ host: options.host, port: PORT }, () => {
      settled = true;
      resolve({ port: PORT, close: () => server.close() });
    });
  });
}
