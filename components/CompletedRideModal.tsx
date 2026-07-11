"use client";

import { useEffect } from "react";
import type { Dificultad, PlataformaVideo } from "@prisma/client";
import { ETIQUETAS_DIFICULTAD } from "@/lib/validation";
import VideoEmbed from "@/components/VideoEmbed";

export type CompletedRide = {
  id: string;
  titulo: string;
  descripcion: string;
  descripcionLarga: string | null;
  fecha: Date;
  lugarSalidaNombre: string | null;
  destinoNombre: string | null;
  dificultad: Dificultad | null;
  distanciaKm: number | null;
  fotos: string[];
  videos: { plataforma: PlataformaVideo; url: string; titulo: string | null }[];
};

const formatoFecha = new Intl.DateTimeFormat("es-CR", {
  timeZone: "America/Costa_Rica",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default function CompletedRideModal({
  ride,
  onClose,
}: {
  ride: CompletedRide;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const parrafos = (ride.descripcionLarga ?? ride.descripcion)
    .split("\n")
    .filter((p) => p.trim().length > 0);

  const meta = [
    formatoFecha.format(ride.fecha),
    ride.dificultad ? ETIQUETAS_DIFICULTAD[ride.dificultad] : null,
    ride.distanciaKm != null ? `${ride.distanciaKm} km` : null,
    ride.lugarSalidaNombre,
  ].filter(Boolean);

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={ride.titulo}
    >
      <div
        className="modal-card relative my-auto w-full max-w-4xl rounded-3xl border border-line bg-surface p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-black/5 text-fg transition-colors hover:bg-black/10"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M6 18 18 6" />
          </svg>
        </button>

        <span className="eyebrow">Ride realizado</span>
        <h2 className="section-title mt-3 !text-3xl">{ride.titulo}</h2>
        <p className="mt-3 text-sm text-muted">{meta.join(" · ")}</p>

        <div className="mt-5 space-y-3 text-muted">
          {parrafos.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {ride.videos.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-4 text-lg font-semibold text-fg">Videos</h3>
            <div className="grid gap-6 sm:grid-cols-2">
              {ride.videos.map((v, i) => (
                <VideoEmbed key={`${v.url}-${i}`} plataforma={v.plataforma} url={v.url} titulo={v.titulo} />
              ))}
            </div>
          </div>
        )}

        {ride.fotos.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-4 text-lg font-semibold text-fg">Fotos</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ride.fotos.map((url, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${url}-${i}`}
                  src={url}
                  alt={`${ride.titulo} ${i + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-xl border border-line object-cover"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
