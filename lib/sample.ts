import type { Catalog } from "./catalog";
type Row = [string, string, string, string, number, number];
const rows: Row[] = [
  ["vista", "Gran San Juan", "Argentina", "Argentina/San_Juan", -31.54, -68.52],
  ["pa", "Ciudad de Panamá", "Panamá", "Panama", 8.98, -79.52],
  ["ny", "Nueva York", "Estados Unidos", "New_York", 40.71, -74.01],
  ["pr", "San Juan", "Puerto Rico", "Puerto_Rico", 18.46, -66.11],
  ["cw", "Willemstad", "Curazao", "Curacao", 12.11, -68.93],
  ["tampa", "Tampa", "Florida, EE. UU.", "New_York", 27.95, -82.46],
  ["sf", "San Francisco", "California, EE. UU.", "Los_Angeles", 37.77, -122.42],
  ["co", "Medellín", "Colombia", "Bogota", 6.25, -75.56],
  ["mx", "Ciudad de México", "México", "Mexico_City", 19.43, -99.13],
  ["pe", "Lima", "Perú", "Lima", -12.05, -77.04],
];
// Editorial photography only. Station metadata comes from Radio Browser.
export function sampleCatalog(): Catalog {
  return {
    cities: rows.map(([id, name, country, tz, latitude, longitude]) => ({
      id,
      name,
      country,
      timeZone: "America/" + tz,
      latitude,
      longitude,
    })),
  };
}
