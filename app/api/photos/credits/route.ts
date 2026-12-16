import photos from "@/data/photos.json";

export function GET() {
  return Response.json(photos);
}
