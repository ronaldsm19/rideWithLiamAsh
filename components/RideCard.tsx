import type { Dificultad } from "@prisma/client";
import { ETIQUETAS_DIFICULTAD } from "@/lib/validation";
import Logo from "@/components/Logo";

export type RideCardData = {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: Date;
  dificultad: Dificultad | null;
  distanciaKm: number | null;
  lugarSalidaNombre: string | null;
  destinoNombre: string | null;
  fotos: string[];
  cantidadVideos: number;
};

const formatoFecha = new Intl.DateTimeFormat("es-CR", {
  timeZone: "America/Costa_Rica",
  weekday: "short",
  day: "numeric",
  month: "short",
});

export default function RideCard({
  ride,
  variant,
  logoUrl,
}: {
  ride: RideCardData;
  variant: "proximo" | "pasado";
  logoUrl?: string | null;
}) {
  const cover = ride.fotos[0];
  const fecha = formatoFecha.format(ride.fecha).replace(/\./g, "");
  const lugar = variant === "pasado" ? ride.lugarSalidaNombre ?? ride.destinoNombre : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-line bg-surface text-left shadow-[0_6px_20px_-8px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-black/15 hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.35)]">
      {/* Portada */}
      <div className="relative aspect-[16/10] overflow-hidden bg-bg-soft">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt={ride.titulo}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="grid h-full w-full place-items-center opacity-[0.14]">
            <Logo className="h-10 w-auto text-black" src={logoUrl} />
          </div>
        )}

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {ride.dificultad && <span className="badge badge-dark">{ETIQUETAS_DIFICULTAD[ride.dificultad]}</span>}
          {ride.distanciaKm != null && <span className="badge badge-red">{ride.distanciaKm} km</span>}
        </div>

        {variant === "pasado" && ride.cantidadVideos > 0 && (
          <span className="badge badge-dark absolute right-3 top-3 gap-1">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
            {ride.cantidadVideos}
          </span>
        )}
      </div>

      {/* Cuerpo */}
      <div className="flex flex-1 flex-col p-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent-ink">{fecha}</p>
        <h3 className="mt-1.5 text-lg font-bold leading-tight tracking-[-0.01em] text-fg">{ride.titulo}</h3>
        {lugar && <p className="mt-1 text-sm text-muted">{lugar}</p>}
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{ride.descripcion}</p>

        <div className="mt-auto pt-5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              variant === "proximo"
                ? "bg-ink text-white group-hover:bg-[#1b1b21]"
                : "text-accent-ink"
            }`}
          >
            {variant === "proximo" ? "Ver ride" : "Ver fotos y videos"}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform group-hover:translate-x-0.5"
              aria-hidden
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}
