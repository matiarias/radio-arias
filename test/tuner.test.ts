import { afterEach, expect, it, vi } from "vitest";
import { Tuner } from "@/lib/tuner";

function setup() {
  vi.useFakeTimers();
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockReturnValue(false);
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const tuner = new Tuner();
  const station = { address: "/first", select: vi.fn() };
  tuner.tune(station);
  const media = (index: number) => play.mock.contexts[index] as HTMLAudioElement;
  const first = media(0);
  first.dispatchEvent(new Event("playing"));
  return { tuner, station, first, media, play };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("keeps only the original audible until the latest requested station plays", () => {
  const { tuner, first, media, play } = setup();
  tuner.tune({ address: "/second", select: vi.fn() });
  const second = media(1);
  expect(first).toHaveAttribute("src", "/first");
  expect(first.muted).toBe(false);
  expect(second.muted).toBe(true);
  expect(tuner.getStatus()).toBe("Cambiando");
  tuner.tune({ address: "/third", select: vi.fn() });
  expect(second).not.toHaveAttribute("src");
  second.dispatchEvent(new Event("playing"));
  first.dispatchEvent(new Event("playing"));
  expect(tuner.getStatus()).toBe("Cambiando");
  expect(first).toHaveAttribute("src", "/first");
  const third = media(2);
  tuner.setLevel(false, 0.61);
  expect(third.muted).toBe(true);
  third.dispatchEvent(new Event("playing"));
  expect(first).not.toHaveAttribute("src");
  expect(third.muted).toBe(false);
  expect(third.volume).toBe(0.61);
  expect(tuner.getStatus()).toBe("En vivo");
  vi.advanceTimersByTime(60000);
  expect(play).toHaveBeenCalledTimes(3);
  tuner.stop();
});

it("restores the previous selection after one failed retry and respects mute", () => {
  const { tuner, station, first, media } = setup();
  tuner.tune({ address: "/second", select: vi.fn() });
  tuner.setLevel(true, 0.4);
  media(1).dispatchEvent(new Event("error"));
  expect(station.select).not.toHaveBeenCalled();
  expect(media(2).muted).toBe(true);
  vi.advanceTimersByTime(28000);
  expect(station.select).toHaveBeenCalledTimes(1);
  expect(first).toHaveAttribute("src", "/first");
  expect(first.muted).toBe(true);
  expect(tuner.getStatus()).toBe("Sigue la anterior");
  vi.advanceTimersByTime(3000);
  expect(tuner.getStatus()).toBe("En vivo");
  tuner.stop();
});

it("cancels a change on return and closes both streams on stop", () => {
  const { tuner, station, first, media, play } = setup();
  const next = { address: "/second", select: vi.fn() };
  tuner.tune(next);
  tuner.tune(station);
  expect(play).toHaveBeenCalledTimes(2);
  expect(media(1)).not.toHaveAttribute("src");
  expect(tuner.getStatus()).toBe("En vivo");
  tuner.tune(next);
  tuner.stop();
  expect(first).not.toHaveAttribute("src");
  expect(media(2)).not.toHaveAttribute("src");
  vi.advanceTimersByTime(60000);
  expect(play).toHaveBeenCalledTimes(3);
  expect(tuner.running).toBe(false);
});
