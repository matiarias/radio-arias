import type { Locale } from "./languages";
import { describe, type Place } from "./geography";

const countries = {
  es: new Intl.DisplayNames(["es"], { type: "region" }),
  en: new Intl.DisplayNames(["en"], { type: "region" }),
};

// Older favorites store the area as a single Spanish string, sometimes with an ISO suffix.
const countryCodes = new Map<string, string>([["EE. UU.", "US"]]);
for (const code of "AG AI AR AW BB BL BM BO BQ BR BS BZ CA CL CO CR CU CW DM DO EC FK GD GF GL GP GS GT GY HN HT JM KN KY LC MF MQ MS MX NI PA PE PM PR PY SR SV SX TC TT US UY VC VE VG VI".split(
  " ",
)) {
  countryCodes.set(countries.es.of(code) ?? code, code);
  countryCodes.set(code, code);
}

export function localizedArea(value: string, lang: Locale) {
  if (lang === "es") return value;
  const text = value.replace(/^Zona de /, "Area around ");
  const separator = text.lastIndexOf(", ");
  const offset = separator < 0 ? 0 : separator + 2;
  const code = countryCodes.get(text.slice(offset));
  return code ? text.slice(0, offset) + (countries.en.of(code) ?? code) : text;
}

export function localizedPlace(p: Place, lang: Locale) {
  if (lang === "es") return describe(p);
  const country = /^[A-Z]{2}$/.test(p.code) ? countries.en.of(p.code) : undefined;
  return [p.region, country ?? p.country].filter(Boolean).join(", ");
}

export function coverageDate(value: string, locale: string) {
  const day = new Date(value);
  return Number.isNaN(day.getTime())
    ? value
    : new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(day);
}
