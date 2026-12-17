import type { Message } from "./messages";

// Allow both directory mirrors (8 s each) and up to 12 s to start the medium.
const startupTimeout = 28000;
const recoveryTimeout = 12000;
function release(audio: HTMLAudioElement) {
  audio.onplaying = null;
  audio.onended = null;
  audio.onerror = null;
  audio.onwaiting = null;
  audio.onstalled = null;
  audio.onpause = null;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
}

type Station = { address: string; select: () => void };
type Attempt = Station & {
  audio: HTMLAudioElement;
  timer?: number;
  retry: boolean;
  buffering: boolean;
};

export class Tuner {
  private live?: Attempt;
  private pending?: Attempt;
  private notice?: number;
  private muted = false;
  private volume = 0.3;

  private status: Message | null = null;
  private listeners = new Set<() => void>();
  getStatus = () => this.status;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private report(status: Message | null) {
    this.status = status;
    for (const listener of this.listeners) listener();
  }

  get running() {
    return Boolean(this.pending || this.live);
  }

  get address() {
    return (this.pending ?? this.live)?.address;
  }

  setLevel(muted: boolean, volume: number) {
    this.muted = muted;
    this.volume = volume;
    if (this.live) {
      this.live.audio.volume = volume;
      this.live.audio.muted = muted;
    }
    if (this.pending) {
      this.pending.audio.volume = volume;
      this.pending.audio.muted = muted || Boolean(this.live);
    }
  }

  private discard(attempt: Attempt) {
    if (this.pending === attempt) this.pending = undefined;
    if (this.live === attempt) this.live = undefined;
    clearTimeout(attempt.timer);
    release(attempt.audio);
  }

  stop() {
    clearTimeout(this.notice);
    if (this.pending) this.discard(this.pending);
    if (this.live) this.discard(this.live);
    this.report(null);
  }

  tune(station: Station) {
    clearTimeout(this.notice);
    if (this.pending?.address === station.address) return;
    if (this.pending) this.discard(this.pending);
    if (this.live?.address === station.address) {
      this.report(this.live.buffering ? "Reconectando" : "En vivo");
      return;
    }
    this.connect(station, true);
  }

  private failed(attempt: Attempt, reason: Message = "Sin señal") {
    if (attempt !== this.pending && attempt !== this.live) return;
    this.discard(attempt);
    // The previous stream ended while a replacement was already loading.
    if (this.pending) {
      this.pending.audio.muted = this.muted;
      return;
    }
    if (attempt.retry && reason === "Sin señal") {
      this.connect(attempt, false);
    } else if (this.live) {
      const previous = this.live;
      previous.select();
      this.report("Sigue la anterior");
      this.notice = window.setTimeout(() => {
        if (this.live === previous && !this.pending)
          this.report(previous.buffering ? "Reconectando" : "En vivo");
      }, 3000);
    } else {
      this.report(reason);
    }
  }

  private connect({ address, select }: Station, retry: boolean) {
    const audio = new Audio();
    const attempt: Attempt = { address, select, audio, retry, buffering: false };
    this.pending = attempt;
    audio.preload = "none";
    audio.volume = this.volume;
    // Start inside the user gesture. Only the confirmed station is audible.
    audio.muted = this.muted || Boolean(this.live);
    this.report(this.live ? "Cambiando" : retry ? "Conectando" : "Reconectando");
    const fail = () => this.failed(attempt);
    attempt.timer = window.setTimeout(fail, startupTimeout);
    audio.onerror = fail;
    audio.onended = fail;
    audio.onpause = () => {
      if (audio.paused && !audio.ended && !audio.error) this.failed(attempt, "En pausa");
    };
    const buffer = () => {
      if (this.live !== attempt || attempt.buffering) return;
      attempt.buffering = true;
      if (!this.pending) this.report("Reconectando");
      attempt.timer = window.setTimeout(fail, recoveryTimeout);
    };
    audio.onwaiting = buffer;
    audio.onstalled = () => {
      if (audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) buffer();
    };
    audio.onplaying = () => {
      if (audio.paused || (attempt !== this.pending && attempt !== this.live)) return;
      clearTimeout(attempt.timer);
      attempt.buffering = false;
      if (attempt === this.pending) {
        if (this.live) this.discard(this.live);
        this.pending = undefined;
        this.live = attempt;
        audio.muted = this.muted;
      }
      if (!this.pending) this.report("En vivo");
    };
    audio.src = address;
    void audio.play().catch((error: unknown) => {
      this.failed(
        attempt,
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "Reproducción bloqueada"
          : "Sin señal",
      );
    });
  }
}
