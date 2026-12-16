// Four seconds of softly filtered receiver noise, mono PCM.
export const dynamic = "force-static";
export function GET() {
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
  let sample = 0;
  let seed = 42;
  for (let i = 0; i < size / 2; i++) {
    seed = (seed * 16807) % 2147483647;
    sample = sample * 0.7 + (seed / 2147483647 - 0.5) * 4500;
    const fade = Math.min(1, i / 2000, (size / 2 - i) / 4000);
    data.writeInt16LE(Math.round(sample * fade), 44 + i * 2);
  }
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "audio/wav" } });
}
