import type { CSSProperties } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { obtenerSiteConfig } from "@/lib/site";
import NavMenu, { type NavLink } from "@/components/NavMenu";
import AboutUs from "@/components/AboutUs";
import RideCard from "@/components/RideCard";
import CompletedRidesGrid from "@/components/CompletedRidesGrid";
import ComunidadCTA from "@/components/ComunidadCTA";
import SocialFooter from "@/components/SocialFooter";
import Reveal from "@/components/Reveal";
import { Section, IconArrowRight, IconChevronDown } from "@/components/ui";

export const dynamic = "force-dynamic";

const rise = (delay: number): CSSProperties => ({ "--rise-delay": `${delay}ms` }) as CSSProperties;

export default async function Home() {
  const [config, proximos, pasados] = await Promise.all([
    obtenerSiteConfig(),
    prisma.ride.findMany({
      where: { publicado: true, estado: "proximo" },
      orderBy: { fecha: "asc" },
    }),
    prisma.ride.findMany({
      where: { publicado: true, estado: "pasado" },
      orderBy: { fecha: "desc" },
    }),
  ]);

  const links: NavLink[] = [
    { href: "#nosotros", label: "Nosotros" },
    { href: "#proximos", label: "Próximos rides" },
    { href: "#realizados", label: "Rides realizados" },
    { href: "#comunidad", label: "Comunidad" },
  ];

  const heroTitulo = config.heroTitulo || config.marca;
  const heroSubtitulo = config.heroSubtitulo || "Rodadas en moto por Costa Rica.";
  const heroFoto = config.heroFoto;

  return (
    <>
      <NavMenu marca={config.marca} links={links} ctaHref="#comunidad" ctaLabel="Sumate" />

      <main id="top" className="flex flex-col">
        {/* ---------- Hero ---------- */}
        <section className="relative -mt-[var(--nav-h)] flex min-h-[88svh] items-end overflow-hidden">
          {heroFoto ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroFoto} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-black/40" aria-hidden />
              <div
                className="absolute inset-0"
                aria-hidden
                style={{
                  background:
                    "linear-gradient(to top, var(--color-bg) 2%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.35) 100%)",
                }}
              />
              <div className="grain" aria-hidden />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-bg-soft" aria-hidden />
              <div className="aurora" aria-hidden />
            </>
          )}

          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-24 pt-32 sm:px-8">
            <span
              className={`rise text-xs font-semibold uppercase tracking-[0.22em] ${
                heroFoto ? "text-accent-soft" : "text-accent-ink"
              }`}
              style={rise(80)}
            >
              {config.marca}
            </span>

            <h1
              className={`rise mt-5 max-w-4xl text-balance text-5xl font-semibold leading-[1.03] tracking-tight sm:text-7xl md:text-8xl ${
                heroFoto ? "text-white" : "text-fg"
              }`}
              style={rise(180)}
            >
              {heroTitulo}
            </h1>

            <p
              className={`rise mt-6 max-w-xl text-lg leading-relaxed sm:text-xl ${
                heroFoto ? "text-white/85" : "text-muted"
              }`}
              style={rise(300)}
            >
              {heroSubtitulo}
            </p>

            <div className="rise mt-10 flex flex-wrap items-center gap-3" style={rise(420)}>
              <a href="#proximos" className="btn btn-primary">
                Ver próximos rides
                <IconArrowRight />
              </a>
              <a
                href="#nosotros"
                className={
                  heroFoto
                    ? "btn btn-secondary !border-white/25 !bg-white/15 !text-white"
                    : "btn btn-secondary"
                }
              >
                Sobre nosotros
              </a>
            </div>
          </div>

          <div className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2" aria-hidden>
            <div className={`scroll-cue flex flex-col items-center gap-1 ${heroFoto ? "text-white/70" : "text-faint"}`}>
              <span className="text-[10px] font-medium uppercase tracking-[0.2em]">Deslizá</span>
              <IconChevronDown />
            </div>
          </div>
        </section>

        {/* ---------- Sobre nosotros ---------- */}
        {config.aboutTexto && (
          <AboutUs
            titulo={config.aboutTitulo || "Sobre nosotros"}
            texto={config.aboutTexto}
            fotos={config.aboutFotos}
          />
        )}

        {/* ---------- Próximos rides ---------- */}
        <Section
          id="proximos"
          eyebrow="Próximos rides"
          title="¿A dónde vamos?"
          description="Sumate a las próximas rodadas. Revisá la ruta, la fecha y reservá tu cupo."
        >
          {proximos.length === 0 ? (
            <p className="text-muted">Todavía no hay próximos rides publicados. ¡Volvé pronto!</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {proximos.map((ride, i) => (
                <Reveal key={ride.id} delay={i * 80}>
                  <Link
                    href={`/rides/${ride.id}`}
                    className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <RideCard
                      variant="proximo"
                      ride={{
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
                      }}
                    />
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </Section>

        {/* ---------- Rides realizados ---------- */}
        <Section
          id="realizados"
          eyebrow="Rides realizados"
          title="Por dónde hemos rodado"
          description="Tocá cualquier ride para ver todas las fotos y videos del recorrido."
        >
          <CompletedRidesGrid
            rides={pasados.map((ride) => ({
              id: ride.id,
              titulo: ride.titulo,
              descripcion: ride.descripcion,
              descripcionLarga: ride.descripcionLarga,
              fecha: ride.fecha,
              lugarSalidaNombre: ride.lugarSalidaNombre,
              destinoNombre: ride.destinoNombre,
              dificultad: ride.dificultad,
              distanciaKm: ride.distanciaKm,
              fotos: ride.fotos,
              videos: ride.videos.map((v) => ({
                plataforma: v.plataforma,
                url: v.url,
                titulo: v.titulo,
              })),
            }))}
          />
        </Section>

        {/* ---------- Comunidad ---------- */}
        {(config.comunidadTexto || config.whatsappNumero) && (
          <ComunidadCTA
            texto={
              config.comunidadTexto ||
              "¿Querés rodar con nosotros? Escribinos y sumate a la comunidad."
            }
            whatsappNumero={config.whatsappNumero}
            whatsappMensaje={config.whatsappMensaje}
          />
        )}

        <SocialFooter
          marca={config.marca}
          instagramUrl={config.instagramUrl}
          facebookUrl={config.facebookUrl}
          tiktokUrl={config.tiktokUrl}
          youtubeUrl={config.youtubeUrl}
          wikilocUrl={config.wikilocUrl}
        />
      </main>
    </>
  );
}
