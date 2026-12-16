import { placeById } from "@/lib/locations";
import { findCityPhoto } from "@/lib/photo-lookup";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !/^[a-z]\d{1,14}$/.test(id)) return Response.json({ photo: null }, { status: 400 });
  const place = placeById(id);
  if (!place) return Response.json({ photo: null }, { status: 404 });

  try {
    const photo = (await findCityPhoto(place)) ?? null;
    return Response.json(
      { photo },
      {
        headers: {
          "Cache-Control": photo
            ? "public, max-age=86400, s-maxage=604800"
            : "public, max-age=900, s-maxage=86400",
        },
      },
    );
  } catch {
    return Response.json(
      { photo: null },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
