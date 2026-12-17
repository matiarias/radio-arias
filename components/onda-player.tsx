import { useLanguage } from "./language";
import { Tuner } from "@/lib/tuner";
import {
  type Ref,
  useSyncExternalStore,
  useImperativeHandle,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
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
export type TuningControls = {
  tune: (address: string, select: () => void, play: boolean) => void;
};
export function OndaPlayer({
  ref,
  restoreSelection,
  choose,
  source,
  muted,
  setMuted,
  step,
  disabled,
  save,
  favorite,
}: {
  ref?: Ref<TuningControls>;
  restoreSelection?: () => void;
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
  const level = useRef<HTMLInputElement>(null);
  const idle = source ? "Escuchar" : "Elegir señal en vivo";
  const [tuner] = useState(() => new Tuner());
  const status = useSyncExternalStore(tuner.subscribe, tuner.getStatus, tuner.getStatus);
  const playing = status === "En vivo" || status === "Sigue la anterior";
  const busy =
    playing || status === "Conectando" || status === "Reconectando" || status === "Cambiando";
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
  useLayoutEffect(() => () => tuner.stop(), [tuner]);
  useLayoutEffect(() => {
    // Restoring preferences or browsing while stopped must never start audio.
    if (source !== tuner.address) {
      tuner.stop();
    }
  }, [source, tuner]);

  useImperativeHandle(
    ref,
    () => ({
      tune(address, select, play) {
        if (!play && !tuner.running) return;
        tuner.setLevel(muted, volume / 100);
        tuner.tune({ address, select });
      },
    }),
    [muted, tuner, volume],
  );

  function toggle() {
    if (!source) return choose();
    if (tuner.running) {
      tuner.stop();
    } else {
      tuner.setLevel(muted, volume / 100);
      tuner.tune({ address: source, select: restoreSelection ?? (() => {}) });
    }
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
          aria-label={t(busy ? "Detener radio" : status ? "Reintentar" : idle)}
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
          {status ? t(status) : ""}
        </span>
        <button disabled={disabled} aria-label={t("Emisora siguiente")} onClick={() => step(1)}>
          <FiSkipForward />
        </button>
      </div>
      <div className="mixer">
        <motion.button
          className="heart"
          aria-label={t("Favorita del reproductor")}
          disabled={!save}
          aria-pressed={favorite}
          onClick={save}
          whileTap={{ scale: 0.88 }}
        >
          <FiHeart />
        </motion.button>
        <button
          aria-label={t("Silenciar")}
          aria-pressed={muted}
          onClick={() => {
            tuner.setLevel(!muted, volume / 100);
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
            tuner.setLevel(false, Number(value) / 100);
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
