export type Place = {
  id: string;
  name: string;
  code: string;
  country: string;
  region: string;
  latitude: number;
  longitude: number;
  timeZone: string;
};
export type CoverageSpot = Place & { count: number };
export type CoverageIndex = { points: CoverageSpot[]; date: string };

export const featured: Record<string, string> = {
  vista: "g3837213",
  ny: "g5128581",
  pa: "g3703443",
  mx: "g3530597",
  tampa: "g4174757",
  sf: "g5391959",
  pr: "g4568127",
  co: "g3674962",
  cw: "g3513090",
  pe: "g3936456",
};
export function describe(p: Place) {
  return [p.region, p.country].filter(Boolean).join(", ");
}
