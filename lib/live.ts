import { uuid } from "./directory";
import type { Choice } from "./preferences";

// FM Activa explicitly invites sharing its intact signal in a player.
// https://fmactivachivil.com.ar/ — verified 2026-12-16. No proxy or recording.
export const activa: Choice = {
  id: "ar:chivilcoy:activa",
  name: "FM Activa 90.5",
  location: "Chivilcoy, Buenos Aires",
  frequency: 90.5,
};
export function sourceFor(id?: string) {
  if (id && uuid.test(id)) return "/api/stations/" + id + "/stream";
  return id === activa.id ? "https://emisoras.fmbrother.com/8204/;/" : undefined;
}
