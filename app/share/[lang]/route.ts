import { ImageResponse } from "next/og";
import { createElement as h } from "react";
import { locales, isLocale } from "@/lib/languages";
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
          paddingLeft: 96,
          background: "linear-gradient(120deg,#0c1020,#252e61)",
          color: "#f6f5ff",
        },
      },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", height: 120 } },
        ...[30, 58, 92, 48, 112, 70, 38, 56, 28].map((height, i) =>
          h("div", {
            key: i,
            style: {
              width: 10,
              height,
              marginRight: 12,
              borderRadius: 8,
              background: i < 5 ? "#9fb9ff" : "#90e2f5",
            },
          }),
        ),
      ),
      h("div", { style: { fontSize: 116, letterSpacing: -5, marginTop: 30 } }, "Radio Arias"),
      h(
        "div",
        { style: { fontSize: 46, color: "#c7d7ff" } },
        lang === "es" ? "Radios FM en vivo por ciudad" : "Live FM radio by city",
      ),
    ),
    { width: 1200, height: 630 },
  );
}
