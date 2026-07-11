import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { obtenerSiteConfig } from "@/lib/site";
import { LINKS_NAV } from "@/lib/nav";
import NavMenu from "@/components/NavMenu";
import SeccionRides from "@/components/SeccionRides";
import SocialFooter from "@/components/SocialFooter";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Rides realizados" };

export default async function RealizadosPage() {
  const [config, pasados] = await Promise.all([
    obtenerSiteConfig(),
    prisma.ride.findMany({ where: { publicado: true, estado: "pasado" }, orderBy: { fecha: "desc" } }),
  ]);

  return (
    <>
      <NavMenu marca={config.marca} logoUrl={config.logoUrl} links={LINKS_NAV} ctaHref="/comunidad" ctaLabel="Sumate" />
      <main id="top" className="flex flex-col pt-6">
        <SeccionRides
          variant="pasado"
          eyebrow="Rides realizados"
          title="Por dónde hemos rodado"
          description="Tocá cualquier ride para ver la ruta, las fotos y los videos del recorrido."
          vacio="Todavía no hay rides realizados publicados. ¡Pronto los subimos!"
          rides={pasados}
          logoUrl={config.logoUrl}
        />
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
