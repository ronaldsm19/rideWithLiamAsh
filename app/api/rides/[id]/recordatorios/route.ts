import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enviarRecordatorioPago } from "@/lib/email";
import { montoRestante } from "@/lib/pago";

/**
 * Envío masivo de recordatorios de pago para un ride: a todos los inscritos aprobados
 * que aún no están "pagado". Devuelve el conteo y si el correo está habilitado (para
 * que la UI avise cuando SMTP está apagado).
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const ride = await prisma.ride.findUnique({ where: { id } });
  if (!ride) {
    return NextResponse.json({ error: "ride_no_encontrado" }, { status: 404 });
  }

  const pendientes = await prisma.solicitud.findMany({
    where: { rideId: id, estado: "aprobada", estadoPago: { not: "pagado" } },
  });

  const resultados = await Promise.allSettled(
    pendientes.map((solicitud) =>
      enviarRecordatorioPago(solicitud, ride, {
        montoRestante: montoRestante(solicitud.montoTotal, solicitud.montoPagado),
      })
    )
  );

  const emailHabilitado = process.env.EMAIL_ENABLED === "true";
  const enviados = resultados.filter((r) => r.status === "fulfilled" && r.value === true).length;

  return NextResponse.json({
    total: pendientes.length,
    enviados,
    emailHabilitado,
  });
}
