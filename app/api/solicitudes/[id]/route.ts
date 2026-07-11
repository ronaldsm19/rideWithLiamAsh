import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { accionSolicitudSchema } from "@/lib/validation";
import { enviarNotificacionEstado, enviarRecordatorioPago } from "@/lib/email";
import { montoRestante } from "@/lib/pago";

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

  if (accion.accion === "revertir") {
    const actualizada = await prisma.solicitud.update({
      where: { id },
      data: { estado: "pendiente", motivoRechazo: null },
    });
    return NextResponse.json({ solicitud: actualizada });
  }

  if (accion.accion === "editar") {
    // Re-chequeo de duplicado: otra inscripción activa (distinta a esta) con el mismo
    // correo + moto en el mismo ride.
    const duplicada = await prisma.solicitud.findFirst({
      where: {
        id: { not: id },
        rideId: solicitud.rideId,
        correo: accion.correo,
        marcaMoto: accion.marcaMoto,
        modeloMoto: accion.modeloMoto,
        estado: { in: ["pendiente", "aprobada"] },
      },
    });

    if (duplicada) {
      return NextResponse.json(
        {
          error: "duplicado",
          message: "Ya existe otra inscripción activa con ese correo y esa moto en este ride.",
        },
        { status: 409 }
      );
    }

    const actualizada = await prisma.solicitud.update({
      where: { id },
      data: {
        nombreCompleto: accion.nombreCompleto,
        correo: accion.correo,
        marcaMoto: accion.marcaMoto,
        modeloMoto: accion.modeloMoto,
        licenciaVigente: accion.licenciaVigente,
        cilindrada: accion.cilindrada,
        aniosExperiencia: accion.aniosExperiencia,
        equipoCasco: accion.equipoCasco,
        equipoGuantes: accion.equipoGuantes,
        equipoChaqueta: accion.equipoChaqueta,
        respuestas:
          accion.respuestas === undefined
            ? undefined
            : (accion.respuestas as Prisma.InputJsonValue),
      },
    });
    return NextResponse.json({ solicitud: actualizada });
  }

  if (accion.accion === "registrarPago") {
    const montoTotal = accion.montoTotal ?? null;
    // Clamp: nunca registrar más pagado que el total (cuando hay total definido).
    const montoPagado =
      montoTotal != null ? Math.min(accion.montoPagado, montoTotal) : accion.montoPagado;

    const actualizada = await prisma.solicitud.update({
      where: { id },
      data: {
        estadoPago: accion.estadoPago,
        montoTotal,
        montoPagado,
        notasPago: accion.notasPago ? accion.notasPago : null,
      },
    });
    return NextResponse.json({ solicitud: actualizada });
  }

  if (accion.accion === "recordarPago") {
    const restante = montoRestante(solicitud.montoTotal, solicitud.montoPagado);
    const emailHabilitado = ride
      ? await enviarRecordatorioPago(solicitud, ride, { montoRestante: restante })
      : false;
    return NextResponse.json({ emailHabilitado, montoRestante: restante });
  }

  return NextResponse.json({ error: "accion_no_soportada" }, { status: 400 });
}
