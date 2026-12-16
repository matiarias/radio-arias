import { uuid } from "@/lib/directory";
import { streamById } from "@/lib/radio-browser";

const headers = { "Cache-Control": "no-store" };

export async function GET(_: Request, { params }: { params: Promise<{ uuid: string }> }) {
  const { uuid: id } = await params;
  if (!uuid.test(id)) return new Response(null, { status: 400, headers });

  try {
    const source = await streamById(id.toLowerCase());
    if (!source) return new Response(null, { status: 404, headers });
    return new Response(null, { status: 302, headers: { ...headers, Location: source } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
