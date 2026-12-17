import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "./lib/languages";

export function proxy(request: NextRequest) {
  const preferred = request.cookies.get("arias.lang")?.value;
  const target = request.nextUrl.clone();
  target.pathname = "/" + (isLocale(preferred) ? preferred : "es");
  const response = NextResponse.redirect(target);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: "/" };
