import { uuid } from "@/lib/directory";
import { byId } from "@/lib/radio-browser";
export async function GET(_: Request, { params }: { params: Promise<{ uuid: string }> }) {
  const { uuid: id } = await params;
  if (!uuid.test(id)) return Response.json({ error: "UUID inválido" }, { status: 400 });
  try {
    const item = await byId(id);
    return item
      ? Response.json(item)
      : Response.json({ error: "No se encontró la FM" }, { status: 404 });
  } catch {
    return Response.json({ error: "Directorio no disponible" }, { status: 503 });
  }
}
