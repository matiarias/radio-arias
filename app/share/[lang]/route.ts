import { ImageResponse } from "next/og";
import { createElement as h } from "react";
import { AtlasMark } from "@/components/atlas-mark";
import { locales, isLocale, shareLines } from "@/lib/languages";
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}
export async function GET(_: Request, { params }: RouteContext<"/share/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response(null, { status: 404 });
  return new ImageResponse(
    h(
      "div",
      {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingLeft: 90,
          background: "linear-gradient(120deg,#0c1020,#212e5a)",
          color: "#f6f5ff",
        },
      },
      h(
        "div",
        { style: { display: "flex", position: "absolute", right: -160, top: -125, opacity: 0.09 } },
        h(AtlasMark, { size: 800 }),
      ),
      h(
        "div",
        { style: { display: "flex", alignItems: "center" } },
        h(AtlasMark, { size: 185 }),
        h(
          "div",
          { style: { display: "flex", flexDirection: "column", marginLeft: 28 } },
          h(
            "div",
            { style: { fontSize: 42, letterSpacing: 16, color: "#a6beff", fontWeight: 700 } },
            "RADIO",
          ),
          h(
            "div",
            { style: { fontSize: 142, lineHeight: 1, letterSpacing: -7, fontWeight: 700 } },
            "Atlas",
          ),
        ),
      ),
      h("div", { style: { fontSize: 54, marginTop: 55, letterSpacing: -1.8 } }, shareLines[lang]),
      h(
        "div",
        { style: { fontSize: 34, color: "#c7d7ff", marginTop: 16 } },
        lang === "es"
          ? "Explorá el mapa y escuchá las voces de cada ciudad."
          : "Explore the map and hear the voices of each city.",
      ),
    ),
    { width: 1200, height: 630 },
  );
}
