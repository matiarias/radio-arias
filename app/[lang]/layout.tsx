import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
const dmSans = localFont({
  src: "../../public/fonts/DMSans.ttf",
  weight: "100 1000",
  display: "swap",
});

import "../geography.css";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/components/language";
import { locales, isLocale, titles, descriptions } from "@/lib/languages";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}
export const dynamicParams = false;
type Props = LayoutProps<"/[lang]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { title: titles[lang], description: descriptions[lang] };
}

export default async function Layout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang}>
      <body className={dmSans.className}>
        <LanguageProvider initial={lang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
