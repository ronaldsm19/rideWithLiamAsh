import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ESTADOS_SOLICITUD } from "@/lib/validation";
import AdminHeader from "@/components/admin/AdminHeader";
import FormularioRide, { type RideFormData } from "@/components/admin/FormularioRide";
import ContadoresAdmin from "@/components/admin/ContadoresAdmin";
import FiltrosEstado from "@/components/admin/FiltrosEstado";
import TablaSolicitudes from "@/components/admin/TablaSolicitudes";

export const metadata: Metadata = { title: "Editar ride" };
export const dynamic = "force-dynamic";

const ES_OBJECT_ID = /^[a-f\d]{24}$/i;

export default async function EditarRidePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ estado?: string }>;
}) {
  const { id } = await params;
  const { estado } = await searchParams;

  if (!ES_OBJECT_ID.test(id)) notFound();

  const ride = await prisma.ride.findUnique({ where: { id } });
  if (!ride) notFound();

  const solicitudes = await prisma.solicitud.findMany({
    where: { rideId: id },
    orderBy: { createdAt: "desc" },
  });

  const contadores = {
    total: solicitudes.length,
    pendiente: solicitudes.filter((s) => s.estado === "pendiente").length,
    aprobada: solicitudes.filter((s) => s.estado === "aprobada").length,
    rechazada: solicitudes.filter((s) => s.estado === "rechazada").length,
  };

  const estadoFiltro = ESTADOS_SOLICITUD.find((e) => e === estado);
  const solicitudesFiltradas = estadoFiltro
    ? solicitudes.filter((s) => s.estado === estadoFiltro)
    : solicitudes;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <AdminHeader titulo={`Editar: ${ride.titulo}`} back={{ href: "/admin/rides", label: "Rides" }} />

      <FormularioRide ride={ride as RideFormData} />

      {ride.tomaInscripciones && (
        <section className="mt-14 border-t border-line pt-10">
          <h2 className="mb-6 text-xl font-semibold text-fg">Inscripciones de este ride</h2>

          <div className="mb-6">
            <ContadoresAdmin
              total={contadores.total}
              pendientes={contadores.pendiente}
              aprobadas={contadores.aprobada}
              rechazadas={contadores.rechazada}
              cuposMax={ride.cuposMax ?? 0}
            />
          </div>

          <div className="mb-4">
            <FiltrosEstado estadoActivo={estadoFiltro} contadores={contadores} basePath={`/admin/rides/${id}`} />
          </div>

          <TablaSolicitudes
            solicitudes={solicitudesFiltradas}
            campos={ride.campos.map((c) => ({ clave: c.clave, etiqueta: c.etiqueta }))}
          />
        </section>
      )}
    </main>
  );
}
