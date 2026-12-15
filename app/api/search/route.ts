import { lookup, params } from "@/lib/locations";
import { findStations } from "@/lib/radio-browser";
export async function GET(req: Request) {
  const args = params(req.url);
  if (!args || args.q.length < 2)
    return Response.json({ error: "Escribí al menos dos caracteres" }, { status: 400 });
  const { q, country, offset, limit } = args;
  const locations = lookup(q, country, offset, limit);
  try {
    return Response.json({ locations, stations: await findStations(q, country, offset, limit) });
  } catch {
    return Response.json({ locations, stations: null });
  }
}
