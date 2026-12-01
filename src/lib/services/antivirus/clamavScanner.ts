import net from "net";

export interface ScanResult {
  isInfected: boolean;
  viruses?: string[];
  rawResponse?: string;
  scanError?: string;
}

export class ClamAVScanner {
  private host: string;
  private port: number;
  private enabled: boolean;

  constructor() {
    this.host = process.env.CLAMAV_HOST || "localhost";
    this.port = parseInt(process.env.CLAMAV_PORT || "3310", 10);
    this.enabled = process.env.CLAMAV_ENABLED === "true";
  }

  /**
   * Scans a buffer using the ClamAV clamd INSTREAM protocol.
   */
  public async scanBuffer(buffer: Buffer): Promise<ScanResult> {
    if (!this.enabled) {
      // In development or when ClamAV is disabled, pass scan gracefully
      return { isInfected: false };
    }

    return new Promise((resolve) => {
      const socket = new net.Socket();
      let response = "";

      socket.setTimeout(30000); // 30s timeout

      socket.connect(this.port, this.host, () => {
        // Send INSTREAM command
        socket.write("zINSTREAM\0");

        // Send buffer in chunks (prefix with 4-byte chunk size in network byte order)
        const chunkSize = 2048;
        let offset = 0;

        while (offset < buffer.length) {
          const chunk = buffer.subarray(offset, offset + chunkSize);
          const lengthBuffer = Buffer.alloc(4);
          lengthBuffer.writeUInt32BE(chunk.length, 0);
          socket.write(lengthBuffer);
          socket.write(chunk);
          offset += chunkSize;
        }

        // Send 0-length chunk to terminate stream
        const zeroBuffer = Buffer.alloc(4);
        zeroBuffer.writeUInt32BE(0, 0);
        socket.write(zeroBuffer);
      });

      socket.on("data", (data) => {
        response += data.toString();
      });

      socket.on("end", () => {
        socket.destroy();
        const trimmed = response.trim();
        if (trimmed.includes("FOUND")) {
          const match = trimmed.match(/stream:\s*(.+)\s*FOUND/i);
          const virus = match ? match[1] : "Unknown threat";
          resolve({ isInfected: true, viruses: [virus], rawResponse: trimmed });
        } else {
          resolve({ isInfected: false, rawResponse: trimmed });
        }
      });

      socket.on("error", (err) => {
        console.warn("[ClamAV] Connection warning:", err.message);
        socket.destroy();
        resolve({
          isInfected: false,
          scanError: `ClamAV unreachable: ${err.message}`,
          rawResponse: `ClamAV unreachable: ${err.message}`,
        });
      });

      socket.on("timeout", () => {
        socket.destroy();
        resolve({
          isInfected: false,
          scanError: "ClamAV timeout",
          rawResponse: "ClamAV timeout",
        });
      });
    });
  }
}

export const clamavScanner = new ClamAVScanner();
