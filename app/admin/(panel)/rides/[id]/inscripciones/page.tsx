import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ESTADOS_SOLICITUD, ESTADOS_PAGO } from "@/lib/validation";
import { montoRestante } from "@/lib/pago";
import AdminHeader from "@/components/admin/AdminHeader";
import ContadoresAdmin from "@/components/admin/ContadoresAdmin";
import ResumenPagos from "@/components/admin/ResumenPagos";
import FiltrosInscripciones from "@/components/admin/FiltrosInscripciones";
import TablaInscripciones, { type InscripcionFila } from "@/components/admin/TablaInscripciones";

export const metadata: Metadata = { title: "Inscripciones y pagos" };
export const dynamic = "force-dynamic";

const ES_OBJECT_ID = /^[a-f\d]{24}$/i;

export default async function InscripcionesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ estado?: string; pago?: string }>;
}) {
  const { id } = await params;
  const { estado, pago } = await searchParams;

  if (!ES_OBJECT_ID.test(id)) notFound();

  const ride = await prisma.ride.findUnique({ where: { id } });
  if (!ride) notFound();

  const solicitudes = await prisma.solicitud.findMany({
    where: { rideId: id },
    orderBy: { createdAt: "desc" },
  });

  const conteos = {
    total: solicitudes.length,
    estado: {
      pendiente: solicitudes.filter((s) => s.estado === "pendiente").length,
      aprobada: solicitudes.filter((s) => s.estado === "aprobada").length,
      rechazada: solicitudes.filter((s) => s.estado === "rechazada").length,
    },
    pago: {
      sin_pagar: solicitudes.filter((s) => s.estadoPago === "sin_pagar").length,
      aparto: solicitudes.filter((s) => s.estadoPago === "aparto").length,
      parcial: solicitudes.filter((s) => s.estadoPago === "parcial").length,
      pagado: solicitudes.filter((s) => s.estadoPago === "pagado").length,
    },
  };

  // Dinero: sobre inscripciones NO rechazadas.
  const noRechazadas = solicitudes.filter((s) => s.estado !== "rechazada");
  const aCobrar = noRechazadas.reduce((acc, s) => acc + (s.montoTotal ?? 0), 0);
  const cobrado = noRechazadas.reduce((acc, s) => acc + s.montoPagado, 0);
  const pendiente = noRechazadas.reduce((acc, s) => acc + montoRestante(s.montoTotal, s.montoPagado), 0);

  const estadoFiltro = ESTADOS_SOLICITUD.find((e) => e === estado);
  const pagoFiltro = ESTADOS_PAGO.find((p) => p === pago);
  let filtradas = solicitudes;
  if (estadoFiltro) filtradas = filtradas.filter((s) => s.estado === estadoFiltro);
  if (pagoFiltro) filtradas = filtradas.filter((s) => s.estadoPago === pagoFiltro);

  const campos = ride.campos
    .filter((c) => c.activo)
    .sort((a, b) => a.orden - b.orden)
    .map((c) => ({
      etiqueta: c.etiqueta,
      clave: c.clave,
      tipo: c.tipo,
      opciones: c.opciones,
      requerido: c.requerido,
      ayuda: c.ayuda,
    }));

  const emailHabilitado = process.env.EMAIL_ENABLED === "true";

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <AdminHeader
        titulo={`Inscripciones: ${ride.titulo}`}
        back={{ href: `/admin/rides/${id}`, label: "Editar ride" }}
      />

      <div className="space-y-8">
        <ResumenPagos aCobrar={aCobrar} cobrado={cobrado} pendiente={pendiente} />

        <ContadoresAdmin
          total={conteos.total}
          pendientes={conteos.estado.pendiente}
          aprobadas={conteos.estado.aprobada}
          rechazadas={conteos.estado.rechazada}
          cuposMax={ride.cuposMax ?? 0}
        />

        <FiltrosInscripciones
          basePath={`/admin/rides/${id}/inscripciones`}
          estadoActivo={estadoFiltro}
          pagoActivo={pagoFiltro}
          conteos={conteos}
        />

        <TablaInscripciones
          solicitudes={filtradas as InscripcionFila[]}
          campos={campos}
          rideId={id}
          montoApartado={ride.montoApartado}
          emailHabilitado={emailHabilitado}
        />
      </div>
    </main>
  );
}
