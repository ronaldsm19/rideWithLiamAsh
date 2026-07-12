import { obtenerSiteConfig } from "@/lib/site";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const config = await obtenerSiteConfig();

  return (
    <div className="min-h-dvh w-full lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <AdminSidebar marca={config.marca} logoUrl={config.logoUrl} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
