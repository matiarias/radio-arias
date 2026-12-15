export interface Station {
  id: string;
  name: string;
  frequency: number;
  cityId: string;
}
export interface City {
  id: string;
  name: string;
  country: string;
  timeZone: string;
  latitude: number;
  longitude: number;
  image: { src: string; author: string; license: string; url: string };
  stations: Station[];
}
export interface Catalog {
  cities: City[];
}
export function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
}
export function search(cities: City[], query: string) {
  const words = normalize(query).split(/\s+/);
  const matches = (s: string) => words.every((w) => normalize(s).includes(w));
  return cities.flatMap<{ city: City; station?: Station }>((city) => {
    const label = city.name + " " + city.country;
    if (matches(label)) return [{ city }];
    return city.stations
      .filter((s) => matches(label + " " + s.name + " " + s.frequency + " FM"))
      .map((station) => ({ city, station }));
  });
}
export function neighbors<T>(items: T[], item: T, offset: number) {
  const index = items.indexOf(item);
  return items[(index + (offset % items.length) + items.length) % items.length];
}
