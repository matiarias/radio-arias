import { lookup, params, placeById } from "@/lib/locations";
export function GET(req: Request) {
  const args = params(req.url);
  if (!args) return Response.json({ error: "Consulta inválida" }, { status: 400 });
  const id = new URL(req.url).searchParams.get("id");
  const headers = { "Cache-Control": "public, max-age=86400" };
  if (id) {
    const item = placeById(id);
    return item
      ? Response.json(item, { headers })
      : Response.json({ error: "Destino desconocido" }, { status: 404 });
  }
  return Response.json(lookup(args.q, args.country, args.offset, args.limit), { headers });
}
