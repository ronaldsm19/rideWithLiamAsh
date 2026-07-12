import Link from "next/link";
import type { Ride } from "@prisma/client";
import RideCard from "@/components/RideCard";
import Reveal from "@/components/Reveal";
import { Section, IconArrowRight } from "@/components/ui";

function aCard(ride: Ride) {
  return {
    id: ride.id,
    titulo: ride.titulo,
    descripcion: ride.descripcion,
    fecha: ride.fecha,
    dificultad: ride.dificultad,
    distanciaKm: ride.distanciaKm,
    lugarSalidaNombre: ride.lugarSalidaNombre,
    destinoNombre: ride.destinoNombre,
    fotos: ride.fotos,
    cantidadVideos: ride.videos.length,
  };
}

/**
 * Grilla de rides (próximos o realizados). Cada tarjeta lleva a su página /rides/[id].
 * Se usa en el home (con `verTodosHref`) y en las páginas dedicadas.
 */
export default function SeccionRides({
  id,
  variant,
  eyebrow,
  title,
  description,
  vacio,
  rides,
  verTodosHref,
  logoUrl,
}: {
  id?: string;
  variant: "proximo" | "pasado";
  eyebrow: string;
  title: string;
  description?: string;
  vacio: string;
  rides: Ride[];
  verTodosHref?: string;
  logoUrl?: string | null;
}) {
  return (
    <Section id={id} eyebrow={eyebrow} title={title} description={description}>
      {rides.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-black/15 bg-black/[0.015] px-6 py-14 text-center">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent/[0.08] text-2xl">🏍️</div>
          <p className="mx-auto max-w-sm text-base font-medium text-muted">{vacio}</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rides.map((ride, i) => (
              <Reveal key={ride.id} delay={i * 80}>
                <Link
                  href={`/rides/${ride.id}`}
                  className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <RideCard variant={variant} ride={aCard(ride)} logoUrl={logoUrl} />
                </Link>
              </Reveal>
            ))}
          </div>

          {verTodosHref && (
            <div className="mt-8">
              <Link href={verTodosHref} className="btn btn-secondary">
                Ver todos
                <IconArrowRight />
              </Link>
            </div>
          )}
        </>
      )}
    </Section>
  );
}
