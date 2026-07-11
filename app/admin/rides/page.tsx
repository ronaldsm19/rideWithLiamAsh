import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import ListaRides, { type RideResumen } from "@/components/admin/ListaRides";

export const metadata: Metadata = { title: "Rides" };
export const dynamic = "force-dynamic";

export default async function AdminRidesPage() {
  const rides = await prisma.ride.findMany({ orderBy: [{ estado: "asc" }, { fecha: "desc" }] });

  const resumen: RideResumen[] = await Promise.all(
    rides.map(async (r) => {
      const [aprobadas, pendientes] = await Promise.all([
        prisma.solicitud.count({ where: { rideId: r.id, estado: "aprobada" } }),
        prisma.solicitud.count({ where: { rideId: r.id, estado: "pendiente" } }),
      ]);
      return {
        id: r.id,
        titulo: r.titulo,
        fecha: r.fecha.toISOString(),
        estado: r.estado,
        publicado: r.publicado,
        tomaInscripciones: r.tomaInscripciones,
        cuposMax: r.cuposMax,
        aprobadas,
        pendientes,
      };
    })
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <AdminHeader titulo="Rides" subtitulo="Creá y editá los rides del sitio" back={{ href: "/admin", label: "Panel" }} />

      <div className="mb-5">
        <Link href="/admin/rides/nuevo" className="btn btn-primary">
          + Nuevo ride
        </Link>
      </div>

      <ListaRides rides={resumen} />
    </main>
  );
}
