import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { solicitudSchema } from "@/lib/validation";

const ES_OBJECT_ID = /^[a-f\d]{24}$/i;

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  if (!body) {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = solicitudSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "datos_invalidos", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const data = parsed.data;

  if (!ES_OBJECT_ID.test(data.rideId)) {
    return NextResponse.json({ error: "ride_no_encontrado" }, { status: 404 });
  }

  const ride = await prisma.ride.findUnique({ where: { id: data.rideId } });
  if (!ride) {
    return NextResponse.json({ error: "ride_no_encontrado" }, { status: 404 });
  }

  if (ride.estado !== "proximo" || !ride.tomaInscripciones) {
    return NextResponse.json(
      {
        error: "ride_cerrado",
        message: "Este ride no está recibiendo inscripciones en este momento.",
      },
      { status: 409 }
    );
  }

  const existente = await prisma.solicitud.findFirst({
    where: {
      rideId: data.rideId,
      correo: data.correo,
      marcaMoto: data.marcaMoto,
      modeloMoto: data.modeloMoto,
      estado: { in: ["pendiente", "aprobada"] },
    },
  });

  if (existente) {
    return NextResponse.json(
      {
        error: "duplicado",
        message:
          "Ya existe una solicitud activa con ese correo y esa moto para este ride. Si creés que es un error, contactá al organizador.",
      },
      { status: 409 }
    );
  }

  const { respuestas, ...resto } = data;
  const solicitud = await prisma.solicitud.create({
    data: {
      ...resto,
      respuestas: respuestas ? (respuestas as Prisma.InputJsonValue) : undefined,
    },
  });

  return NextResponse.json({ solicitud }, { status: 201 });
}
