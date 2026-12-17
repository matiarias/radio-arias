export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export function isLocale(value: unknown): value is Locale {
  return locales.some((lang) => lang === value);
}
export const titles = {
  es: "Radio Arias · Escuchá radios FM en vivo por ciudad",
  en: "Radio Arias · Listen to live FM radio by city",
};
export const descriptions = {
  es: "Buscá emisoras FM en el mapa de América, escuchá radios locales en vivo y guardá tus favoritas. Explorá desde San Juan, Argentina, hasta Nueva York.",
  en: "Explore FM stations across the Americas by city or on the map. Listen live, save favorites and discover local radio from San Juan, Argentina, to New York.",
};
