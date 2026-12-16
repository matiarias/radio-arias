import { useEffect, useRef, useState } from "react";
import { FiPlay, FiSquare } from "react-icons/fi";

const key = "arias.volume";
export function SoundCheck() {
  const active = useRef<HTMLAudioElement | null>(null);
  const level = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("Probar sonido");
  const busy = status === "Conectando" || status === "Estática";
  useEffect(() => {
    try {
      const value = localStorage.getItem(key);
      if (level.current && value && Number(value) >= 0 && Number(value) <= 100)
        level.current.value = value;
    } catch {
      /* Storage is optional. */
    }
    return () => {
      const audio = active.current;
      active.current = null;
      audio?.pause();
    };
  }, []);
  function toggle() {
    if (active.current) {
      active.current.pause();
      active.current = null;
      setStatus("Probar sonido");
      return;
    }
    function start(retry: boolean) {
      const audio = new Audio();
      active.current = audio;
      audio.volume = Number(level.current?.value ?? 30) / 100;
      setStatus("Conectando");
      const timer = window.setTimeout(fail, 5000);
      function fail() {
        clearTimeout(timer);
        if (active.current !== audio) return;
        active.current = null;
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        if (retry) start(false);
        else setStatus("Reintentar");
      }
      audio.onerror = fail;
      audio.onplaying = () => {
        clearTimeout(timer);
        if (active.current === audio) setStatus("Estática");
      };
      audio.onended = () => {
        if (active.current === audio) {
          active.current = null;
          setStatus("Probar sonido");
        }
      };
      audio.src = "/sound-check";
      void audio.play().catch(fail);
    }
    start(true);
  }
  return (
    <div className="sound-check">
      <button
        onClick={toggle}
        aria-label={busy ? "Detener prueba" : status}
        title="Prueba local de estática de 4 segundos"
      >
        {busy ? <FiSquare /> : <FiPlay />}
        <span role="status">{status}</span>
      </button>
      <input
        aria-label="Volumen de prueba"
        ref={level}
        type="range"
        defaultValue="30"
        min="0"
        max="100"
        onChange={(event) => {
          const value = event.target.value;
          if (active.current) active.current.volume = Number(value) / 100;
          try {
            localStorage.setItem(key, value);
          } catch {
            /* Private browsing. */
          }
        }}
      />
    </div>
  );
}
