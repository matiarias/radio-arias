export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export function isLocale(value: unknown): value is Locale {
  return locales.some((lang) => lang === value);
}
export const titles = {
  es: "Radio Arias · A esta hora, en otra ciudad",
  en: "Radio Arias · At this hour, in another city",
};
export const descriptions = {
  es: "Explorá ciudades y escuchá radios FM de América desde Gran San Juan, Argentina.",
  en: "Explore cities and listen to FM stations across the Americas, starting in Gran San Juan, Argentina.",
};
