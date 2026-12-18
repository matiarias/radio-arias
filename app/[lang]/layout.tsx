import type { Viewport } from "next";
import { origin } from "@/lib/site";
import localFont from "next/font/local";
import "../globals.css";
const dmSans = localFont({
  src: "../../public/fonts/DMSans.woff2",
  weight: "100 1000",
  display: "swap",
});

import "../geography.css";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/components/language";
import { locales, isLocale, descriptions } from "@/lib/languages";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}
export const dynamicParams = false;
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};
type Props = LayoutProps<"/[lang]">;

export default async function Layout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang}>
      <body className={dmSans.className}>
        {origin && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "Radio Atlas",
                url: origin + "/",
                inLanguage: locales,
                description: descriptions[lang],
              }).replace(/</g, "\\u003c"),
            }}
          />
        )}
        <LanguageProvider initial={lang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
