import { titles, descriptions, type Locale } from "./languages";

// Only publish destinations with an editorial introduction in both languages.
export const guides = [
  {
    id: "vista",
    slug: "gran-san-juan",
    es: "Gran San Juan",
    en: "Greater San Juan",
    summary: {
      es: "Escuchá las FM de Gran San Juan, Argentina. Para encontrar emisoras de otras localidades sanjuaninas, ampliá la búsqueda a la provincia.",
      en: "Listen to FM radio in Greater San Juan, Argentina. Expand to the province for stations outside the city, distinct from San Juan in Puerto Rico.",
    },
  },
  {
    id: "ny",
    slug: "new-york",
    es: "Nueva York",
    en: "New York City",
    summary: {
      es: "Explorá las radios FM de Nueva York, Estados Unidos. Si buscás una señal de Brooklyn, probá también con el nombre del barrio en Buscar.",
      en: "Find local FM stations in New York City, United States. For a Brooklyn station, try searching by borough or by the station’s name.",
    },
  },
  {
    id: "mx",
    slug: "ciudad-de-mexico",
    es: "Ciudad de México",
    en: "Mexico City",
    summary: {
      es: "Recorré las FM de Ciudad de México. Algunas emisoras se identifican como CDMX y otras por su nombre. Usá Buscar para localizar una señal concreta.",
      en: "Explore FM stations in Mexico City. Some listings use CDMX instead of the full city name. Search by station name to narrow the results.",
    },
  },
  {
    id: "co",
    slug: "medellin",
    es: "Medellín",
    en: "Medellín",
    summary: {
      es: "Sintonizá las FM de Medellín, Colombia. Para comparar lo que suena en la ciudad con otras emisoras de Antioquia, ampliá a la región.",
      en: "Tune in to Medellín, Colombia. Expand to the region to compare local FM radio with stations elsewhere in Antioquia.",
    },
  },
  {
    id: "sf",
    slug: "san-francisco",
    es: "San Francisco",
    en: "San Francisco",
    summary: {
      es: "Encontrá radios FM de San Francisco, California. Las fichas cercanas pueden corresponder a otras localidades de la bahía. Revisá la zona de cada señal.",
      en: "Discover FM radio in San Francisco, California. Nearby listings may come from other Bay Area cities, so check the area under each station name.",
    },
  },
  {
    id: "tampa",
    slug: "tampa",
    es: "Tampa",
    en: "Tampa",
    summary: {
      es: "Escuchá las FM de Tampa, Florida. Para buscar otra radio de la bahía, elegí por separado la localidad que te interesa en el mapa.",
      en: "Listen to FM stations in Tampa, Florida. To explore a different part of Tampa Bay, pick another nearby city on the radio map.",
    },
  },
];
export type Guide = (typeof guides)[number];
export function pageInfo(lang: Locale, guide?: Guide) {
  const path = (locale: Locale) => "/" + locale + (guide ? "/radio/" + guide.slug : "");
  return {
    path: path(lang),
    languages: { es: path("es"), en: path("en"), "x-default": path("es") },
    title: guide
      ? (lang === "es" ? "Radios FM en vivo en " + guide.es : "Live FM radio in " + guide.en) +
        " | Radio Arias"
      : titles[lang],
    description: guide ? guide.summary[lang] : descriptions[lang],
  };
}
