"use client";

import { useEffect, useRef, useState } from "react";

export default function Carousel({
  fotos,
  intervalMs = 5000,
  alt = "",
}: {
  fotos: string[];
  intervalMs?: number;
  alt?: string;
}) {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const total = fotos.length;

  const irA = (i: number) => setIndice(((i % total) + total) % total);

  const reduceMotion = useRef(false);
  useEffect(() => {
    reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (total <= 1 || pausado || reduceMotion.current) return;
    const t = window.setInterval(() => {
      setIndice((i) => (i + 1) % total);
    }, intervalMs);
    return () => window.clearInterval(t);
  }, [total, pausado, intervalMs]);

  if (total === 0) return null;

  return (
    <div
      className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-line bg-bg-soft shadow-[0_24px_60px_-30px_rgba(0,0,0,0.4)] sm:aspect-[4/5]"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      {fotos.map((url, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`${url}-${i}`}
          src={url}
          alt={i === indice ? alt : ""}
          aria-hidden={i !== indice}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
            i === indice ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={() => irA(indice - 1)}
            aria-label="Foto anterior"
            className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-fg shadow-md backdrop-blur transition-colors hover:bg-white"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => irA(indice + 1)}
            aria-label="Foto siguiente"
            className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-fg shadow-md backdrop-blur transition-colors hover:bg-white"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>

          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {fotos.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => irA(i)}
                aria-label={`Ir a la foto ${i + 1}`}
                aria-current={i === indice}
                className={`h-2 rounded-full transition-all ${
                  i === indice ? "w-6 bg-white" : "w-2 bg-white/60 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
