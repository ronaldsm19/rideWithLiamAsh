import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { obtenerSiteConfig } from "@/lib/site";
import { ETIQUETAS_DIFICULTAD } from "@/lib/validation";
import MapaRutaCliente from "@/components/MapaRutaCliente";
import GaleriaFotos from "@/components/GaleriaFotos";
import CuposIndicator from "@/components/CuposIndicator";
import FormularioInscripcion from "@/components/FormularioInscripcion";
import VideoEmbed from "@/components/VideoEmbed";
import Logo from "@/components/Logo";
import Reveal from "@/components/Reveal";
import {
  Section,
  InfoCard,
  RouteStep,
  IconCalendar,
  IconClock,
  IconPin,
  IconFlag,
  IconGauge,
  IconMountain,
} from "@/components/ui";

export const dynamic = "force-dynamic";

const ES_OBJECT_ID = /^[a-f\d]{24}$/i;

async function obtenerRide(id: string) {
  if (!ES_OBJECT_ID.test(id)) return null;
  return prisma.ride.findUnique({ where: { id } });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const ride = await obtenerRide(id);
  return { title: ride ? ride.titulo : "Ride" };
}

export default async function RideDetalle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [ride, config] = await Promise.all([obtenerRide(id), obtenerSiteConfig()]);

  if (!ride || !ride.publicado) notFound();

  const cuposAprobados = await prisma.solicitud.count({
    where: { rideId: ride.id, estado: "aprobada" },
  });

  const paradas = [...ride.paradas].sort((a, b) => a.orden - b.orden);
  const heroImg = ride.fotos[0];

  const fechaFormateada = new Intl.DateTimeFormat("es-CR", {
    timeZone: "America/Costa_Rica",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(ride.fecha);

  const tieneRuta =
    ride.salidaLat != null &&
    ride.salidaLng != null &&
    ride.destinoLat != null &&
    ride.destinoLng != null;

  const abreInscripciones = ride.estado === "proximo" && ride.tomaInscripciones && ride.cuposMax != null;
  const tieneGaleria = ride.fotos.length > 0 || paradas.some((p) => p.fotos.length > 0);

  return (
    <>
      <header className="sticky top-0 z-50">
        <nav className="glass mx-auto flex h-[var(--nav-h)] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 font-semibold tracking-tight">
            <Logo className="h-5 w-auto shrink-0 text-fg" src={config.logoUrl} />
            <span className="truncate">{config.marca}</span>
          </Link>
          <Link href="/#proximos" className="btn btn-secondary btn-sm">
            ← Volver
          </Link>
        </nav>
      </header>

      <main id="top" className="flex flex-col">
        {/* Hero */}
        <section className="relative -mt-[var(--nav-h)] flex min-h-[70svh] items-end overflow-hidden">
          {heroImg ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroImg} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-black/40" aria-hidden />
              <div
                className="absolute inset-0"
                aria-hidden
                style={{
                  background:
                    "linear-gradient(to top, var(--color-bg) 2%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.35) 100%)",
                }}
              />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-bg-soft" aria-hidden />
              <div className="aurora" aria-hidden />
            </>
          )}

          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-16 pt-28 sm:px-8">
            <span
              className={`font-mono text-xs font-semibold uppercase tracking-[0.16em] ${
                heroImg ? "text-accent-soft" : "text-accent-ink"
              }`}
            >
              {ride.estado === "proximo" ? "Próximo ride" : "Ride realizado"}
            </span>
            <h1
              className={`mt-4 max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl ${
                heroImg ? "text-white" : "text-fg"
              }`}
            >
              {ride.titulo}
            </h1>
            <p className={`mt-5 max-w-xl text-lg ${heroImg ? "text-white/85" : "text-muted"}`}>
              {ride.descripcion}
            </p>
          </div>
        </section>

        {/* Detalles */}
        <Section id="detalles" eyebrow="La salida" title="Detalles del ride">
          {ride.descripcionLarga && (
            <Reveal className="mb-8">
              <p className="max-w-3xl whitespace-pre-line text-base leading-relaxed text-muted sm:text-lg">
                {ride.descripcionLarga}
              </p>
            </Reveal>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Reveal delay={0}>
              <InfoCard icon={<IconCalendar />} label="Fecha">
                <span className="capitalize">{fechaFormateada}</span>
              </InfoCard>
            </Reveal>
            {ride.horaSalida && (
              <Reveal delay={80}>
                <InfoCard icon={<IconClock />} label="Hora de salida">
                  {ride.horaSalida} hrs
                </InfoCard>
              </Reveal>
            )}
            {ride.dificultad && (
              <Reveal delay={160}>
                <InfoCard icon={<IconMountain />} label="Dificultad">
                  {ETIQUETAS_DIFICULTAD[ride.dificultad]}
                </InfoCard>
              </Reveal>
            )}
            {ride.distanciaKm != null && (
              <Reveal delay={240}>
                <InfoCard icon={<IconGauge />} label="Distancia">
                  {ride.distanciaKm} km
                </InfoCard>
              </Reveal>
            )}
            {ride.lugarSalidaNombre && (
              <Reveal delay={0}>
                <InfoCard icon={<IconPin />} label="Punto de salida" sub={ride.lugarSalidaDireccion}>
                  {ride.lugarSalidaNombre}
                </InfoCard>
              </Reveal>
            )}
            {ride.destinoNombre && (
              <Reveal delay={80}>
                <InfoCard icon={<IconFlag />} label="Destino" sub={ride.destinoDireccion}>
                  {ride.destinoNombre}
                </InfoCard>
              </Reveal>
            )}
          </div>

          {abreInscripciones && (
            <Reveal delay={120} className="mt-4">
              <CuposIndicator cuposMax={ride.cuposMax!} cuposAprobados={cuposAprobados} />
            </Reveal>
          )}
        </Section>

        {/* Ruta */}
        {tieneRuta && (
          <Section id="ruta" eyebrow="El recorrido" title="La ruta, parada por parada">
            <Reveal>
              <div className="relative overflow-hidden rounded-3xl border border-line bg-bg-soft p-1.5 shadow-[0_40px_120px_-50px_rgba(0,0,0,0.4)]">
                <div className="overflow-hidden rounded-[1.35rem]">
                  <MapaRutaCliente
                    salida={{ lat: ride.salidaLat!, lng: ride.salidaLng!, nombre: ride.lugarSalidaNombre ?? "Salida" }}
                    destino={{ lat: ride.destinoLat!, lng: ride.destinoLng!, nombre: ride.destinoNombre ?? "Destino" }}
                    paradas={paradas.map((p) => ({ lat: p.lat, lng: p.lng, nombre: p.nombre }))}
                  />
                </div>
              </div>
            </Reveal>

            <Reveal delay={120} className="mt-6">
              <ol className="flex flex-col gap-0 sm:flex-row sm:items-stretch">
                <RouteStep badge="S" title={ride.lugarSalidaNombre ?? "Salida"} sub="Salida" tone="start" />
                {paradas.map((p, i) => (
                  <RouteStep key={`${p.nombre}-${i}`} badge={String(i + 1)} title={p.nombre} sub={p.descripcion ?? "Parada"} />
                ))}
                <RouteStep badge="D" title={ride.destinoNombre ?? "Destino"} sub="Destino" tone="end" last />
              </ol>
            </Reveal>
          </Section>
        )}

        {/* Galería */}
        {tieneGaleria && (
          <Section id="galeria" eyebrow="En imágenes" title="Fotos del ride">
            <Reveal>
              <GaleriaFotos
                fotosSalida={ride.fotos}
                lugarSalidaNombre={ride.lugarSalidaNombre ?? ride.titulo}
                paradas={paradas.map((p) => ({ nombre: p.nombre, descripcion: p.descripcion, fotos: p.fotos }))}
              />
            </Reveal>
          </Section>
        )}

        {/* Videos */}
        {ride.videos.length > 0 && (
          <Section id="videos" eyebrow="En video" title="Videos del ride">
            <Reveal>
              <div className="grid gap-6 sm:grid-cols-2">
                {ride.videos.map((v, i) => (
                  <VideoEmbed key={`${v.url}-${i}`} plataforma={v.plataforma} url={v.url} titulo={v.titulo} />
                ))}
              </div>
            </Reveal>
          </Section>
        )}

        {/* Qué incluye / no incluye / requisitos — se muestra en cualquier ride con contenido */}
        {(ride.incluye.length > 0 || ride.noIncluye.length > 0 || ride.requisitos.length > 0) && (
          <Section id="incluye" eyebrow="El plan" title="¿Qué incluye?">
            {(ride.incluye.length > 0 || ride.noIncluye.length > 0) && (
              <Reveal className="grid gap-4 sm:grid-cols-2">
                {ride.incluye.length > 0 && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                    <p className="mono-label !text-emerald-700">Qué incluye</p>
                    <ul className="mt-3 space-y-2">
                      {ride.incluye.map((it, i) => (
                        <li key={i} className="flex gap-2.5 text-sm text-fg">
                          <span aria-hidden className="mt-0.5 font-bold text-emerald-600">✓</span>
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {ride.noIncluye.length > 0 && (
                  <div className="rounded-2xl border border-line bg-black/[0.015] p-5">
                    <p className="mono-label">No incluye</p>
                    <ul className="mt-3 space-y-2">
                      {ride.noIncluye.map((it, i) => (
                        <li key={i} className="flex gap-2.5 text-sm text-muted">
                          <span aria-hidden className="mt-0.5 font-bold text-red-500">✕</span>
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Reveal>
            )}
            {ride.requisitos.length > 0 && (
              <Reveal className="mt-4 rounded-2xl border border-amber-300/70 bg-amber-50/70 p-5">
                <p className="mono-label !text-amber-700">⚠ Requisitos mínimos</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {ride.requisitos.map((it, i) => (
                    <li key={i} className="flex gap-2.5 text-sm text-fg">
                      <span aria-hidden className="mt-0.5 text-amber-600">•</span>
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </Section>
        )}

        {/* Inscripción */}
        {abreInscripciones && (
          <Section
            id="inscripcion"
            eyebrow="Sumate"
            title="Reservá tu lugar"
            description="Completá tus datos y los de tu moto. Revisamos cada solicitud y te avisamos."
          >
            <Reveal>
              <div className="glass rounded-3xl p-6 sm:p-8 md:p-10">
                <FormularioInscripcion
                  rideId={ride.id}
                  campos={ride.campos
                    .filter((c) => c.activo)
                    .sort((a, b) => a.orden - b.orden)
                    .map((c) => ({
                      etiqueta: c.etiqueta,
                      clave: c.clave,
                      tipo: c.tipo,
                      opciones: c.opciones,
                      requerido: c.requerido,
                      ayuda: c.ayuda,
                    }))}
                />
              </div>
            </Reveal>
          </Section>
        )}

        <footer className="mt-10 border-t border-line">
          <div className="mx-auto flex max-w-6xl items-center justify-center px-5 py-10 text-sm text-faint sm:px-8">
            <Link href="/" className="transition-colors hover:text-fg">
              ← Volver a {config.marca}
            </Link>
          </div>
        </footer>
      </main>
    </>
  );
}
