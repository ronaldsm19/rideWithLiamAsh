import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { obtenerSiteConfig } from "@/lib/site";
import { LINKS_NAV } from "@/lib/nav";
import NavMenu from "@/components/NavMenu";
import SeccionRides from "@/components/SeccionRides";
import SocialFooter from "@/components/SocialFooter";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Próximos rides" };

export default async function ProximosPage() {
  const [config, proximos] = await Promise.all([
    obtenerSiteConfig(),
    prisma.ride.findMany({ where: { publicado: true, estado: "proximo" }, orderBy: { fecha: "asc" } }),
  ]);

  return (
    <>
      <NavMenu marca={config.marca} logoUrl={config.logoUrl} links={LINKS_NAV} ctaHref="/comunidad" ctaLabel="Sumate" />
      <main id="top" className="flex flex-col pt-6">
        <SeccionRides
          variant="proximo"
          eyebrow="Próximos rides"
          title="¿A dónde vamos?"
          description="Sumate a las próximas rodadas. Revisá la ruta, la fecha y reservá tu cupo."
          vacio="Todavía no hay próximos rides publicados. ¡Volvé pronto!"
          rides={proximos}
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
