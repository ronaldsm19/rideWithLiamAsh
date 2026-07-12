import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { montoRestante } from "@/lib/pago";
import AdminHeader from "@/components/admin/AdminHeader";
import FormularioRide, { type RideFormData } from "@/components/admin/FormularioRide";
import ContadoresAdmin from "@/components/admin/ContadoresAdmin";
import ResumenPagos from "@/components/admin/ResumenPagos";

export const metadata: Metadata = { title: "Editar ride" };
export const dynamic = "force-dynamic";

const ES_OBJECT_ID = /^[a-f\d]{24}$/i;

export default async function EditarRidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!ES_OBJECT_ID.test(id)) notFound();

  const ride = await prisma.ride.findUnique({ where: { id } });
  if (!ride) notFound();

  const solicitudes = await prisma.solicitud.findMany({ where: { rideId: id } });

  const contadores = {
    total: solicitudes.length,
    pendiente: solicitudes.filter((s) => s.estado === "pendiente").length,
    aprobada: solicitudes.filter((s) => s.estado === "aprobada").length,
    rechazada: solicitudes.filter((s) => s.estado === "rechazada").length,
  };

  // Dinero: sobre inscripciones NO rechazadas.
  const noRechazadas = solicitudes.filter((s) => s.estado !== "rechazada");
  const aCobrar = noRechazadas.reduce((acc, s) => acc + (s.montoTotal ?? 0), 0);
  const cobrado = noRechazadas.reduce((acc, s) => acc + s.montoPagado, 0);
  const pendiente = noRechazadas.reduce((acc, s) => acc + montoRestante(s.montoTotal, s.montoPagado), 0);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <AdminHeader titulo={`Editar: ${ride.titulo}`} back={{ href: "/admin/rides", label: "Rides" }} />

      <FormularioRide ride={ride as RideFormData} />

      {ride.tomaInscripciones && (
        <section className="mt-14 border-t border-line pt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-fg">Inscripciones y pagos</h2>
            <Link href={`/admin/rides/${id}/inscripciones`} className="btn btn-primary btn-sm">
              Gestionar inscripciones y pagos →
            </Link>
          </div>

          <div className="space-y-6">
            <ResumenPagos aCobrar={aCobrar} cobrado={cobrado} pendiente={pendiente} />
            <ContadoresAdmin
              total={contadores.total}
              pendientes={contadores.pendiente}
              aprobadas={contadores.aprobada}
              rechazadas={contadores.rechazada}
              cuposMax={ride.cuposMax ?? 0}
            />
          </div>
        </section>
      )}
    </main>
  );
}
