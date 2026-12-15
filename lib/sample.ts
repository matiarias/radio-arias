import type { Catalog } from "./catalog";
const originals = {
  vista: "Vista_de_la_ciudad_(11426584576).jpg",
  ny: "View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_(cropped).jpg",
  pa: "Panama_City_at_night.jpg",
  pr: "2013_Old_San_Juan_01.JPG",
  tampa: "Downtown_Tampa,_Florida.jpg",
  cw: "Handelskade_in_Willemstad.jpg",
  sf: "San_Francisco_centered_around_Market_St.jpg",
  co: "Centro_de_Medellín_en_dron_04.jpg",
  pe: "Urban_View_of_Lima,_Peru_09_(Night_City).jpg",
  mx: "Angel-de-la-Independencia--Mexico-D.F.jpg",
};
type Row = [keyof typeof originals, string, string, string, number, number, string, string];
const rows: Row[] = [
  [
    "vista",
    "Gran San Juan",
    "Argentina",
    "Argentina/San_Juan",
    -31.54,
    -68.52,
    "Miguel",
    "by-sa/2.0",
  ],
  ["pa", "Ciudad de Panamá", "Panamá", "Panama", 8.98, -79.52, "Arnaud DG", "by-sa/2.0"],
  ["ny", "Nueva York", "Estados Unidos", "New_York", 40.71, -74.01, "Dllu", "by-sa/4.0"],
  ["pr", "San Juan", "Puerto Rico", "Puerto_Rico", 18.46, -66.11, "Farragutful", "by-sa/3.0"],
  ["cw", "Willemstad", "Curazao", "Curacao", 12.11, -68.93, "Coolcaesar", "by/4.0"],
  ["tampa", "Tampa", "Florida, EE. UU.", "New_York", 27.95, -82.46, "Clément Bardot", "by-sa/4.0"],
  [
    "sf",
    "San Francisco",
    "California, EE. UU.",
    "Los_Angeles",
    37.77,
    -122.42,
    "Podstawko",
    "by-sa/4.0",
  ],
  ["co", "Medellín", "Colombia", "Bogota", 6.25, -75.56, "Juan Gómez", "by/2.0"],
  ["mx", "Ciudad de México", "México", "Mexico_City", 19.43, -99.13, "Intersofia", ""],
  ["pe", "Lima", "Perú", "Lima", -12.05, -77.04, "Zeromilas123", "by-sa/3.0"],
];
// Editorial photography only. Station metadata comes from Radio Browser.
export function sampleCatalog(): Catalog {
  return {
    cities: rows.map(([id, name, country, tz, latitude, longitude, author, license]) => ({
      id,
      name,
      country,
      timeZone: "America/" + tz,
      latitude,
      longitude,
      image: {
        src: "/cities/" + id + ".jpg",
        author,
        license,
        url: "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(originals[id]),
      },
    })),
  };
}
