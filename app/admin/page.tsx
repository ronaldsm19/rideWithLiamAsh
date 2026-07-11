import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { obtenerSiteConfig } from "@/lib/site";
import AdminHeader from "@/components/admin/AdminHeader";

export const metadata: Metadata = {
  title: "Panel de administración",
};

export const dynamic = "force-dynamic";

export default async function AdminHub() {
  const [config, totalRides, proximos, pendientes] = await Promise.all([
    obtenerSiteConfig(),
    prisma.ride.count(),
    prisma.ride.count({ where: { estado: "proximo" } }),
    prisma.solicitud.count({ where: { estado: "pendiente" } }),
  ]);

  const stats = [
    { etiqueta: "Rides", valor: totalRides },
    { etiqueta: "Próximos", valor: proximos },
    { etiqueta: "Inscripciones pendientes", valor: pendientes },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <AdminHeader titulo="Panel de administración" subtitulo={config.marca} />

      <div className="mb-8 grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.etiqueta} className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <p className="text-3xl font-semibold tracking-tight text-fg">{s.valor}</p>
            <p className="mt-1 text-sm text-muted">{s.etiqueta}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/admin/rides" className="card group">
          <h2 className="text-lg font-semibold text-fg">Rides</h2>
          <p className="mt-1 text-sm text-muted">
            Creá y editá los rides próximos y realizados, sus fotos, videos y las inscripciones.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink">
            Gestionar rides →
          </span>
        </Link>

        <Link href="/admin/site" className="card group">
          <h2 className="text-lg font-semibold text-fg">Configuración del sitio</h2>
          <p className="mt-1 text-sm text-muted">
            Editá la marca, el texto y las fotos de &ldquo;Sobre nosotros&rdquo;, el WhatsApp y las redes sociales.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink">
            Editar sitio →
          </span>
        </Link>
      </div>
    </main>
  );
}
