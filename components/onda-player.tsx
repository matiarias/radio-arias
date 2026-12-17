import { useLanguage } from "./language";
import type { Message } from "@/lib/messages";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import {
  FiPlay,
  FiSquare,
  FiSkipBack,
  FiSkipForward,
  FiHeart,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";

import { motion } from "motion/react";
const key = "arias.volume";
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
export function OndaPlayer({
  choose,
  source,
  muted,
  setMuted,
  step,
  disabled,
  save,
  favorite,
}: {
  choose: () => void;
  source?: string;
  muted: boolean;
  setMuted: (value: boolean) => void;
  step: (direction: number) => void;
  disabled: boolean;
  save?: () => void;
  favorite: boolean;
}) {
  const { t } = useLanguage();
  const [volume, setVolume] = useState(30);
  const timerRef = useRef<number | undefined>(undefined);

  const active = useRef<HTMLAudioElement | null>(null);
  const level = useRef<HTMLInputElement>(null);
  const idle = source ? "Escuchar" : "Elegir señal en vivo";
  const [status, setStatus] = useState<Message>(idle);
  const [previousSource, setPreviousSource] = useState(source);
  if (previousSource !== source) {
    setPreviousSource(source);
    setStatus(idle);
  }
  const playing = status === "En vivo";
  const canRetry = ["Sin señal", "Reproducción bloqueada", "En pausa"].includes(status);
  const busy = playing || status === "Conectando" || status === "Reconectando";
  const restore = useCallback((input: HTMLInputElement | null) => {
    level.current = input;
    if (!input) return;
    try {
      const value = localStorage.getItem(key);
      if (level.current && value && Number(value) >= 0 && Number(value) <= 100) {
        level.current.value = value;
        setVolume(Number(value));
      }
    } catch {
      /* Storage is optional. */
    }
  }, []);
  useLayoutEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
      const audio = active.current;
      active.current = null;
      if (audio) release(audio);
    };
  }, [source]);
  function toggle() {
    if (!source) {
      choose();
      return;
    }
    const address = source;
    if (active.current) {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
      const audio = active.current;
      active.current = null;
      release(audio);
      setStatus(idle);
      return;
    }
    function start(retry: boolean, initiallyMuted: boolean) {
      const audio = new Audio();
      audio.preload = "none";
      active.current = audio;
      audio.muted = initiallyMuted;
      audio.volume = Number(level.current?.value ?? 30) / 100;
      setStatus(retry ? "Conectando" : "Reconectando");
      function clearDeadline() {
        clearTimeout(timerRef.current);
        timerRef.current = undefined;
      }
      function stopAttempt() {
        if (active.current !== audio) return false;
        active.current = null;
        clearDeadline();
        release(audio);
        return true;
      }
      function fail() {
        const isMuted = audio.muted;
        if (!stopAttempt()) return;
        if (retry) start(false, isMuted);
        else setStatus("Sin señal");
      }
      function buffer() {
        if (active.current !== audio || timerRef.current !== undefined) return;
        setStatus("Reconectando");
        timerRef.current = window.setTimeout(fail, recoveryTimeout);
      }
      timerRef.current = window.setTimeout(fail, startupTimeout);
      audio.onerror = fail;
      audio.onended = fail;
      audio.onwaiting = buffer;
      audio.onstalled = () => {
        if (audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) buffer();
      };
      audio.onplaying = () => {
        if (active.current !== audio || audio.paused) return;
        clearDeadline();
        setStatus("En vivo");
      };
      audio.onpause = () => {
        if (audio.paused && !audio.ended && stopAttempt()) setStatus("En pausa");
      };
      audio.src = address;
      void audio.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          if (stopAttempt()) setStatus("Reproducción bloqueada");
        } else {
          fail();
        }
      });
    }
    start(true, muted);
  }
  return (
    <div className="onda-player">
      <div className="transport" data-mode={source ? "stream" : "picker"} data-playing={playing}>
        <button disabled={disabled} aria-label={t("Emisora anterior")} onClick={() => step(-1)}>
          <FiSkipBack />
        </button>
        <motion.button
          className="onda-play"
          whileTap={{ scale: 0.95 }}
          onClick={toggle}
          aria-label={t(busy ? "Detener radio" : canRetry ? "Reintentar" : status)}
          title={t(source ? "Radio en vivo · Señal con posible demora" : "Elegir señal en vivo")}
        >
          <span aria-hidden className="meter">
            {Array.from({ length: 17 }, (_, i) => (
              <i
                key={i}
                style={{
                  height: [6, 13, 8, 21, 11, 30, 16, 9, 3, 7, 15, 27, 10, 21, 8, 14, 5][i],
                  animationDelay: -i * 0.13 + "s",
                }}
              />
            ))}
          </span>
          <span className="play-symbol">{busy ? <FiSquare /> : <FiPlay />}</span>
        </motion.button>
        <span className="live-label" role="status">
          {status === idle ? "" : t(status)}
        </span>
        <button disabled={disabled} aria-label={t("Emisora siguiente")} onClick={() => step(1)}>
          <FiSkipForward />
        </button>
      </div>
      <div className="mixer">
        <motion.button
          aria-label={t("Favorita del reproductor")}
          disabled={!save}
          aria-pressed={favorite}
          onClick={save}
          whileTap={{ scale: 0.88 }}
        >
          <FiHeart fill={favorite ? "currentColor" : "none"} />
        </motion.button>
        <button
          aria-label={t("Silenciar")}
          aria-pressed={muted}
          onClick={() => {
            if (active.current) active.current.muted = !muted;
            setMuted(!muted);
          }}
        >
          {muted || !volume ? <FiVolumeX /> : <FiVolume2 />}
        </button>
        <input
          aria-label={t("Volumen de radio")}
          ref={restore}
          type="range"
          defaultValue="30"
          min="0"
          max="100"
          aria-valuetext={volume + " %"}
          onChange={(event) => {
            const value = event.target.value;
            setMuted(false);
            setVolume(Number(value));
            if (active.current) {
              active.current.muted = false;
              active.current.volume = Number(value) / 100;
            }
            try {
              localStorage.setItem(key, value);
            } catch {
              /* Storage is optional. */
            }
          }}
        />
        <span aria-hidden="true">{volume}%</span>
      </div>
    </div>
  );
}
