import type { Metadata } from "next";
import { obtenerSiteConfig } from "@/lib/site";
import { LINKS_NAV } from "@/lib/nav";
import NavMenu from "@/components/NavMenu";
import AboutUs from "@/components/AboutUs";
import SocialFooter from "@/components/SocialFooter";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sobre nosotros" };

export default async function NosotrosPage() {
  const config = await obtenerSiteConfig();

  return (
    <>
      <NavMenu marca={config.marca} logoUrl={config.logoUrl} links={LINKS_NAV} ctaHref="/comunidad" ctaLabel="Sumate" />
      <main id="top" className="flex flex-col pt-6">
        <AboutUs
          titulo={config.aboutTitulo || "Sobre nosotros"}
          texto={config.aboutTexto}
          fotos={config.aboutFotos}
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
