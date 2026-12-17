"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import { type Locale } from "@/lib/languages";
import { localizedArea } from "@/lib/localized-geography";
import { english, type Message } from "@/lib/messages";

const Language = createContext<{ lang: Locale; change: (lang: Locale) => void }>({
  lang: "es",
  change: () => {},
});
export function LanguageProvider({ initial, children }: { initial: Locale; children: ReactNode }) {
  const [lang, setLang] = useState(initial);
  function change(next: Locale) {
    document.documentElement.lang = next;
    try {
      document.cookie = "arias.lang=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax";
    } catch {
      /* The route still works when cookies are disabled. */
    }
    setLang(next);
  }
  return <Language.Provider value={{ lang, change }}>{children}</Language.Provider>;
}

export function useLanguage() {
  const { lang, change } = useContext(Language);
  function t(message: Message) {
    return lang === "en" ? english[message] : message;
  }
  function area(value: string) {
    return localizedArea(value, lang);
  }
  return { lang, change, t, area, locale: lang === "es" ? "es-AR" : "en-US" };
}
