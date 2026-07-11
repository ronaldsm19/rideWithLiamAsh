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
  day: "numeric",
  month: "long",
  year: "numeric",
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
  const fecha = formatoFecha.format(ride.fecha);
  const lugar = variant === "pasado" ? ride.lugarSalidaNombre ?? ride.destinoNombre : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-left shadow-[0_1px_3px_rgba(0,0,0,0.05),0_12px_28px_-20px_rgba(0,0,0,0.25)] transition-all duration-300 group-hover:-translate-y-1 hover:-translate-y-1 hover:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.3)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-bg-soft">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt={ride.titulo}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center opacity-[0.15]">
            <Logo className="h-10 w-auto text-black" src={logoUrl} />
          </div>
        )}

        {/* Badges sobre la imagen */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {ride.dificultad && (
            <span className="rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-fg backdrop-blur">
              {ETIQUETAS_DIFICULTAD[ride.dificultad]}
            </span>
          )}
          {ride.distanciaKm != null && (
            <span className="rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-fg backdrop-blur">
              {ride.distanciaKm} km
            </span>
          )}
        </div>

        {variant === "pasado" && ride.cantidadVideos > 0 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
            {ride.cantidadVideos} {ride.cantidadVideos === 1 ? "video" : "videos"}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-faint">{fecha}</p>
        <h3 className="mt-1 text-lg font-semibold leading-tight text-fg">{ride.titulo}</h3>
        {lugar && <p className="mt-1 text-sm text-muted">{lugar}</p>}
        <p className="mt-2 line-clamp-2 text-sm text-muted">{ride.descripcion}</p>

        <div className="mt-auto pt-4">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink">
            {variant === "proximo" ? "Ver detalles e inscribirme" : "Ver fotos y videos"}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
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
