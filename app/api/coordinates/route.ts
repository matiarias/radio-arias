import { coordinates } from "@/lib/locations";
export const dynamic = "force-static";
export function GET() {
  return Response.json(coordinates());
}
