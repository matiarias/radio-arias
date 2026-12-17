import { params, placeById } from "@/lib/locations";
import { directory } from "@/lib/radio-browser";
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const args = params(req.url);
  if (p.has("scope") && !["local", "region"].includes(p.get("scope")!))
    return Response.json({ error: "Alcance inválido" }, { status: 400 });
  const city = p.get("city");
  const place = args && city && /^[a-z]\d{1,14}$/.test(city) ? placeById(city) : undefined;
  if (!args || !place)
    return Response.json({ error: "Destino o paginación inválidos" }, { status: 400 });
  const regional = p.get("scope") === "region";
  if (regional && !place.region) return Response.json({ error: "Sin región" }, { status: 400 });
  try {
    return Response.json(await directory(place, regional, args.offset, args.limit));
  } catch {
    return Response.json({ error: "Directorio temporalmente no disponible" }, { status: 503 });
  }
}
