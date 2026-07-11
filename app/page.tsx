import type { CSSProperties } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { obtenerSiteConfig } from "@/lib/site";
import { LINKS_NAV } from "@/lib/nav";
import NavMenu from "@/components/NavMenu";
import AboutUs from "@/components/AboutUs";
import SeccionRides from "@/components/SeccionRides";
import ComunidadCTA from "@/components/ComunidadCTA";
import SocialFooter from "@/components/SocialFooter";
import { IconArrowRight, IconChevronDown } from "@/components/ui";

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

  const heroTitulo = config.heroTitulo || config.marca;
  const heroSubtitulo = config.heroSubtitulo || "Rodadas en moto por Costa Rica.";
  const heroFoto = config.heroFoto;

  return (
    <>
      <NavMenu marca={config.marca} logoUrl={config.logoUrl} links={LINKS_NAV} ctaHref="/comunidad" ctaLabel="Sumate" />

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
              <Link href="/proximos" className="btn btn-primary">
                Ver próximos rides
                <IconArrowRight />
              </Link>
              <Link
                href="/nosotros"
                className={
                  heroFoto
                    ? "btn btn-secondary !border-white/25 !bg-white/15 !text-white"
                    : "btn btn-secondary"
                }
              >
                Sobre nosotros
              </Link>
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
        <SeccionRides
          id="proximos"
          variant="proximo"
          eyebrow="Próximos rides"
          title="¿A dónde vamos?"
          description="Sumate a las próximas rodadas. Revisá la ruta, la fecha y reservá tu cupo."
          vacio="Todavía no hay próximos rides publicados. ¡Volvé pronto!"
          rides={proximos}
          verTodosHref="/proximos"
          logoUrl={config.logoUrl}
        />

        {/* ---------- Rides realizados ---------- */}
        <SeccionRides
          id="realizados"
          variant="pasado"
          eyebrow="Rides realizados"
          title="Por dónde hemos rodado"
          description="Tocá cualquier ride para ver la ruta, las fotos y los videos del recorrido."
          vacio="Todavía no hay rides realizados publicados. ¡Pronto los subimos!"
          rides={pasados}
          verTodosHref="/realizados"
          logoUrl={config.logoUrl}
        />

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
          logoUrl={config.logoUrl}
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
