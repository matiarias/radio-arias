"use client";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { FiArrowLeft, FiArrowRight, FiMaximize, FiX, FiActivity } from "react-icons/fi";
import data from "@/data/memorial.json";
import { useLanguage } from "./language";
import "./memorial.css";

export function Memorial() {
  const { lang, t } = useLanguage();
  const [index, setIndex] = useState(0);
  const full = useRef<HTMLDialogElement>(null);
  const fullPhoto = useRef<HTMLImageElement>(null);
  const start = useRef(0);
  const count = data.photos.length;
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (delta) {
        e.preventDefault();
        setIndex((i) => (i + count + delta) % count);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [count]);
  const photo = data.photos[index];
  const letter = data[lang];
  function move(d: number) {
    setIndex((i) => (i + count + d) % count);
  }
  function arrow(d: number) {
    return (
      <button aria-label={d < 0 ? t("Foto anterior") : t("Foto siguiente")} onClick={() => move(d)}>
        {d < 0 ? <FiArrowLeft /> : <FiArrowRight />}
      </button>
    );
  }
  return (
    <div className="studio">
      <div
        className="studio-scene"
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 48) move(dx < 0 ? 1 : -1);
        }}
      >
        {data.photos.map(
          (p, i) =>
            Math.min(Math.abs(i - index), count - Math.abs(i - index)) <= 2 && (
              <div key={p.src} className="studio-frame" aria-hidden={i !== index}>
                <Image
                  unoptimized
                  fill
                  src={p.src}
                  alt={p[lang]}
                  style={{
                    objectPosition: p.x + "% " + p.y + "%",
                    transformOrigin: p.x + "% " + p.y + "%",
                    scale: Math.max(1, p.zoom * 0.85),
                  }}
                />
              </div>
            ),
        )}
        <button
          className="studio-expand"
          aria-label={t("Ver foto completa")}
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            full.current?.showModal();
            fullPhoto.current?.focus({ preventScroll: true });
          }}
        >
          <FiMaximize />
        </button>
        <div className="studio-strip">
          <output>
            {String(index + 1).padStart(2, "0")} / {count}
          </output>
          {arrow(-1)}
          {[-2, -1, 0, 1, 2].map((d) => {
            const i = (index + count + d) % count;
            return (
              <button
                key={d}
                aria-label={t("Fotografía") + " " + (i + 1)}
                aria-current={d === 0}
                onClick={() => move(d)}
              >
                <Image unoptimized width={44} height={44} src={data.photos[i].src} alt="" />
              </button>
            );
          })}
          {arrow(1)}
        </div>
      </div>
      <article>
        <small>
          <FiActivity aria-hidden />
          {t("Homenaje")}
        </small>
        <h3>{letter.name}</h3>
        {letter.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <em>{letter.closing}</em>
      </article>
      <dialog ref={full} className="studio-full" aria-label={t("Ver foto completa")}>
        <Image ref={fullPhoto} tabIndex={-1} unoptimized fill src={photo.src} alt={photo[lang]} />
        <button aria-label={t("Cerrar")} onClick={() => full.current?.close()}>
          <FiX />
        </button>
        {arrow(-1)}
        {arrow(1)}
      </dialog>
    </div>
  );
}
