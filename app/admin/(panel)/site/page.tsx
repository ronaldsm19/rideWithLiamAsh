import type { Metadata } from "next";
import { obtenerSiteConfig } from "@/lib/site";
import AdminHeader from "@/components/admin/AdminHeader";
import FormularioSiteConfig, { type SiteConfigFormData } from "@/components/admin/FormularioSiteConfig";

export const metadata: Metadata = { title: "Configuración del sitio" };
export const dynamic = "force-dynamic";

export default async function AdminSitePage() {
  const config = await obtenerSiteConfig();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <AdminHeader titulo="Configuración del sitio" back={{ href: "/admin", label: "Panel" }} />
      <FormularioSiteConfig config={config as SiteConfigFormData} />
    </main>
  );
}
