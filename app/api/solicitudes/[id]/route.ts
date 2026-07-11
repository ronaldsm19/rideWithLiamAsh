import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { accionSolicitudSchema } from "@/lib/validation";
import { enviarNotificacionEstado } from "@/lib/email";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);

  if (!body) {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = accionSolicitudSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "datos_invalidos", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const solicitud = await prisma.solicitud.findUnique({ where: { id } });
  if (!solicitud) {
    return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
  }

  const accion = parsed.data;
  const ride = await prisma.ride.findUnique({ where: { id: solicitud.rideId } });

  if (accion.accion === "aprobar") {
    if (!accion.confirmarSobrecupo && ride?.cuposMax != null) {
      const cuposAprobados = await prisma.solicitud.count({
        where: { rideId: solicitud.rideId, estado: "aprobada" },
      });

      if (cuposAprobados >= ride.cuposMax) {
        return NextResponse.json(
          {
            error: "cupos_excedidos",
            message: "Ya se alcanzó el cupo máximo. Confirmá si querés aprobar de todas formas.",
            cuposAprobados,
            cuposMax: ride.cuposMax,
          },
          { status: 409 }
        );
      }
    }

    const actualizada = await prisma.solicitud.update({
      where: { id },
      data: { estado: "aprobada", motivoRechazo: null },
    });

    if (ride) await enviarNotificacionEstado(actualizada, ride);

    return NextResponse.json({ solicitud: actualizada });
  }

  if (accion.accion === "rechazar") {
    const actualizada = await prisma.solicitud.update({
      where: { id },
      data: { estado: "rechazada", motivoRechazo: accion.motivoRechazo },
    });

    if (ride) await enviarNotificacionEstado(actualizada, ride);

    return NextResponse.json({ solicitud: actualizada });
  }

  const actualizada = await prisma.solicitud.update({
    where: { id },
    data: { estado: "pendiente", motivoRechazo: null },
  });
  return NextResponse.json({ solicitud: actualizada });
}
