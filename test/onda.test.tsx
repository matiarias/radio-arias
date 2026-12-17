import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LanguageProvider } from "@/components/language";
import { OndaPlayer } from "@/components/onda-player";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function setup(language: "es" | "en" = "es") {
  vi.useFakeTimers();
  const media = HTMLMediaElement.prototype;
  vi.spyOn(media, "pause").mockImplementation(() => {});
  vi.spyOn(media, "load").mockImplementation(() => {});
  const play = vi.spyOn(media, "play").mockResolvedValue();
  const player = (source: string) => (
    <LanguageProvider initial={language}>
      <OndaPlayer
        source={source}
        choose={() => {}}
        muted={false}
        setMuted={() => {}}
        step={() => {}}
        disabled
        favorite={false}
      />
    </LanguageProvider>
  );
  const view = render(player("/first"));
  return { play, changeSource: (source = "/second") => view.rerender(player(source)) };
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

it("gives the resolver time to try both mirrors without extending the deadline on waiting", () => {
  const { play } = setup();
  click("Escuchar");
  const audio = play.mock.contexts[0] as HTMLAudioElement;
  act(() => vi.advanceTimersByTime(16000));
  expect(play).toHaveBeenCalledTimes(1);
  fireEvent(audio, new Event("waiting"));
  act(() => vi.advanceTimersByTime(12000));
  expect(play).toHaveBeenCalledTimes(2);
  expect(audio).not.toHaveAttribute("src");
  act(() => vi.advanceTimersByTime(28000));
  expect(play).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("status")).toHaveTextContent("Sin señal");
});

it("handles an external pause and lets the listener resume manually", () => {
  const { play } = setup();
  click("Escuchar");
  const audio = play.mock.contexts[0] as HTMLAudioElement;
  const paused = vi.spyOn(audio, "paused", "get").mockReturnValue(false);
  fireEvent(audio, new Event("playing"));
  expect(screen.getByRole("status")).toHaveTextContent("En vivo");
  paused.mockReturnValue(true);
  fireEvent(audio, new Event("pause"));
  expect(screen.getByRole("status")).toHaveTextContent("En pausa");
  expect(audio).not.toHaveAttribute("src");
  expect(play).toHaveBeenCalledTimes(1);
  click("Reintentar");
  expect(play).toHaveBeenCalledTimes(2);
});

it("requires another gesture when playback is blocked", async () => {
  const { play } = setup();
  play.mockRejectedValueOnce(new DOMException("Blocked", "NotAllowedError"));
  await act(async () => click("Escuchar"));
  expect(screen.getByRole("status")).toHaveTextContent("Reproducción bloqueada");
  expect(play).toHaveBeenCalledTimes(1);
});

it("ignores a late failure from the station that was replaced", async () => {
  const { play, changeSource } = setup();
  let rejectOld: (error: Error) => void = () => {};
  play.mockImplementationOnce(
    () =>
      new Promise((_, reject) => {
        rejectOld = reject;
      }),
  );
  click("Escuchar");
  const first = play.mock.contexts[0] as HTMLAudioElement;
  changeSource();
  click("Escuchar");
  const second = play.mock.contexts[1] as HTMLAudioElement;
  await act(async () => rejectOld(new Error("Late failure")));
  expect(first).not.toHaveAttribute("src");
  expect(second).toHaveAttribute("src", "/second");
  expect(play).toHaveBeenCalledTimes(2);
  click("Detener radio");
  expect(second).not.toHaveAttribute("src");
});

it("recovers after buffering and limits a later interruption to one reconnect", () => {
  const { play } = setup();
  click("Escuchar");
  const audio = play.mock.contexts[0] as HTMLAudioElement;
  vi.spyOn(audio, "paused", "get").mockReturnValue(false);
  fireEvent(audio, new Event("playing"));
  fireEvent(audio, new Event("waiting"));
  expect(screen.getByRole("status")).toHaveTextContent("Reconectando");
  act(() => vi.advanceTimersByTime(9000));
  fireEvent(audio, new Event("playing"));
  act(() => vi.advanceTimersByTime(13000));
  expect(play).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("status")).toHaveTextContent("En vivo");
  fireEvent(audio, new Event("waiting"));
  act(() => vi.advanceTimersByTime(11000));
  fireEvent(audio, new Event("waiting"));
  act(() => vi.advanceTimersByTime(1000));
  expect(play).toHaveBeenCalledTimes(2);
  expect(audio).not.toHaveAttribute("src");
  const retry = play.mock.contexts[1] as HTMLAudioElement;
  fireEvent(retry, new Event("error"));
  expect(screen.getByRole("status")).toHaveTextContent("Sin señal");
  expect(retry).not.toHaveAttribute("src");
  expect(play).toHaveBeenCalledTimes(2);
});

it("releases each previous source during 100 rapid station changes", () => {
  const { play, changeSource } = setup();
  for (let i = 0; i < 100; i++) {
    click("Escuchar");
    const previous = play.mock.contexts[i] as HTMLAudioElement;
    changeSource("/station/" + i);
    expect(previous).not.toHaveAttribute("src");
    expect(previous.onplaying).toBeNull();
    expect(previous.onerror).toBeNull();
  }
  act(() => vi.advanceTimersByTime(60000));
  expect(play).toHaveBeenCalledTimes(100);
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

it("announces every playback state and recovery action in English", async () => {
  const { play } = setup("en");
  const status = screen.getByRole("status");
  click("Play");
  expect(status).toHaveTextContent("Connecting");
  const audio = play.mock.contexts[0] as HTMLAudioElement;
  const paused = vi.spyOn(audio, "paused", "get").mockReturnValue(false);
  fireEvent(audio, new Event("playing"));
  expect(status).toHaveTextContent("Live");
  fireEvent(audio, new Event("waiting"));
  expect(status).toHaveTextContent("Reconnecting");
  paused.mockReturnValue(true);
  fireEvent(audio, new Event("pause"));
  expect(status).toHaveTextContent("Paused");
  play.mockRejectedValueOnce(new DOMException("Blocked", "NotAllowedError"));
  await act(async () => click("Retry"));
  expect(status).toHaveTextContent("Playback blocked");
  click("Retry");
  fireEvent(play.mock.contexts[2] as HTMLAudioElement, new Event("error"));
  fireEvent(play.mock.contexts[3] as HTMLAudioElement, new Event("error"));
  expect(status).toHaveTextContent("No signal");
  click("Retry");
  click("Stop radio");
  expect(status).toBeEmptyDOMElement();
});
