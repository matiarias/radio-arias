export interface City {
  id: string;
  name: string;
  country: string;
  timeZone: string;
  latitude: number;
  longitude: number;
}
export interface Catalog {
  cities: City[];
}
export function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
}
export function search(cities: City[], query: string, localize?: (value: string) => string) {
  const words = normalize(query).split(/\s+/);
  const matches = (s: string) => words.every((w) => normalize(s).includes(w));
  return cities
    .filter((c) => matches([c.name, c.country, localize?.(c.country)].join(" ")))
    .map((city) => ({ city }));
}
export function neighbors<T>(items: T[], item: T, offset: number) {
  const index = items.indexOf(item);
  return items[(index + (offset % items.length) + items.length) % items.length];
}
