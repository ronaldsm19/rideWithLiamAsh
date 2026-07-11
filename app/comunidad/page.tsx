import type { Metadata } from "next";
import { obtenerSiteConfig } from "@/lib/site";
import { LINKS_NAV } from "@/lib/nav";
import NavMenu from "@/components/NavMenu";
import ComunidadCTA from "@/components/ComunidadCTA";
import SocialFooter from "@/components/SocialFooter";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Comunidad" };

export default async function ComunidadPage() {
  const config = await obtenerSiteConfig();

  return (
    <>
      <NavMenu marca={config.marca} logoUrl={config.logoUrl} links={LINKS_NAV} ctaHref="/comunidad" ctaLabel="Sumate" />
      <main id="top" className="flex flex-col pt-6">
        <ComunidadCTA
          texto={config.comunidadTexto || "¿Querés rodar con nosotros? Escribinos y sumate a la comunidad."}
          whatsappNumero={config.whatsappNumero}
          whatsappMensaje={config.whatsappMensaje}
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
