export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export function isLocale(value: unknown): value is Locale {
  return locales.some((lang) => lang === value);
}
export const titles = {
  es: "Radio Atlas | Radios FM en vivo por país y ciudad de América",
  en: "Radio Atlas | Live FM radio across the Americas by city",
};
export const descriptions = {
  es: "Radio Atlas te permite escuchar radios FM en vivo de toda América. Explorá el mapa por país y ciudad, descubrí programas locales y guardá tus emisoras favoritas.",
  en: "Listen to live FM radio across the Americas with Radio Atlas. Explore the map by country and city, discover local shows and save your favorite stations.",
};
export const shareLines = {
  es: "Radios FM en vivo de toda América",
  en: "Live FM radio across the Americas",
};
