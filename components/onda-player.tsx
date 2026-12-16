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
function release(audio: HTMLAudioElement) {
  audio.onplaying = null;
  audio.onended = null;
  audio.onerror = null;
  audio.onwaiting = null;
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
  const [volume, setVolume] = useState(30);
  const timerRef = useRef<number | undefined>(undefined);

  const active = useRef<HTMLAudioElement | null>(null);
  const level = useRef<HTMLInputElement>(null);
  const idle = source ? "Escuchar" : "Elegir señal en vivo";
  const [status, setStatus] = useState(idle);
  const [previousSource, setPreviousSource] = useState(source);
  if (previousSource !== source) {
    setPreviousSource(source);
    setStatus(idle);
  }
  const playing = status === "En vivo";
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
      release(active.current);
      active.current = null;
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
      let timer = window.setTimeout(fail, 12000);
      timerRef.current = timer;
      function fail() {
        clearTimeout(timer);
        if (active.current !== audio) return;
        active.current = null;
        release(audio);
        if (retry) start(false, audio.muted);
        else setStatus("Sin señal");
      }
      audio.onerror = fail;
      audio.onwaiting = () => {
        if (active.current !== audio) return;
        setStatus("Conectando");
        clearTimeout(timer);
        timer = window.setTimeout(fail, 12000);
        timerRef.current = timer;
      };
      audio.onplaying = () => {
        clearTimeout(timer);
        if (active.current === audio) setStatus("En vivo");
      };
      audio.onended = fail;
      audio.src = address;
      void audio.play().catch(fail);
    }
    start(true, muted);
  }
  return (
    <div className="onda-player">
      <div className="transport" data-mode={source ? "stream" : "picker"} data-playing={playing}>
        <button disabled={disabled} aria-label="Emisora anterior" onClick={() => step(-1)}>
          <FiSkipBack />
        </button>
        <motion.button
          className="onda-play"
          whileTap={{ scale: 0.95 }}
          onClick={toggle}
          aria-label={busy ? "Detener radio" : status === "Sin señal" ? "Reintentar" : status}
          title={source ? "Radio en vivo · Señal con posible demora" : "Elegir señal en vivo"}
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
          {status === idle ? "" : status}
        </span>
        <button disabled={disabled} aria-label="Emisora siguiente" onClick={() => step(1)}>
          <FiSkipForward />
        </button>
      </div>
      <div className="mixer">
        <motion.button
          aria-label="Favorita del reproductor"
          disabled={!save}
          aria-pressed={favorite}
          onClick={save}
          whileTap={{ scale: 0.88 }}
        >
          <FiHeart fill={favorite ? "currentColor" : "none"} />
        </motion.button>
        <button
          aria-label="Silenciar"
          aria-pressed={muted}
          onClick={() => {
            if (active.current) active.current.muted = !muted;
            setMuted(!muted);
          }}
        >
          {muted || !volume ? <FiVolumeX /> : <FiVolume2 />}
        </button>
        <input
          aria-label="Volumen de radio"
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
