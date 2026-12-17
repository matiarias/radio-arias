import { createServer } from "node:http";
import { type Page, test as base } from "@playwright/test";
function silentWav() {
  const rate = 16000;
  const size = rate * 4 * 2;
  const data = Buffer.alloc(44 + size);
  data.write("RIFF");
  data.writeUInt32LE(size + 36, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(size, 40);
  return data;
}

// WebKit may load media outside Playwright routing. Serve silence only during
// media tests on an ephemeral loopback port, never through Next.js.
export const test = base.extend<{ silentUrl: string }>({
  silentUrl: async ({}, provide) => {
    const wav = silentWav();
    const server = createServer((req, res) => {
      const bytes = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      const start = Number(bytes?.[1] ?? 0);
      const end = Math.min(wav.length - 1, Number(bytes?.[2] || wav.length - 1));
      if (start > end) {
        res.writeHead(416, { "Content-Range": "bytes */" + wav.length });
        res.end();
        return;
      }
      const body = wav.subarray(start, end + 1);
      res.writeHead(bytes ? 206 : 200, {
        "Accept-Ranges": "bytes",
        "Content-Type": "audio/wav",
        "Content-Length": body.length,
        ...(bytes ? { "Content-Range": "bytes " + start + "-" + end + "/" + wav.length } : {}),
      });
      res.end(body);
    });
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    try {
      const address = server.address();
      if (!address || typeof address === "string") throw Error("Missing fixture port");
      await provide("http://127.0.0.1:" + address.port + "/silent.wav");
    } finally {
      server.close();
      server.closeAllConnections();
    }
  },
});

export async function useSilentRadio(page: Page, fixture: string) {
  await page.addInitScript((url) => {
    window.Audio = class extends Audio {
      constructor() {
        super();
        this.loop = true;
        Object.defineProperty(this, "src", { set: () => this.setAttribute("src", url) });
      }
    };
  }, fixture);
}
