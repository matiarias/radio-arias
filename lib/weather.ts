import type { Choice } from "./preferences";
// WeatherIndex /v1/stations/{callsign}, GWES feeds checked 2026-12-16.
// Never accept a playback address from the directory or local storage.
export const weather: Choice[] = [
  ["WXK67", "San Antonio, TX"],
  ["KWO35", "Nueva York, NY"],
  ["KWO39", "Chicago, IL"],
  ["KHB60", "Seattle, WA"],
].map(([code, location]) => ({
  id: "noaa:" + code,
  name: "NOAA " + code,
  frequency: 162.55,
  location,
}));
export function weatherSource(id?: string) {
  const station = weather.find((item) => item.id === id);
  if (!station) return;
  const code = station.id.slice(5);
  return "https://wxr.gwes-cdn.net/" + code + (code === "KWO39" ? "-Alt2" : "");
}
