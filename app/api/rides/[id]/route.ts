import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rideSchema } from "@/lib/validation";
import { aRideData } from "@/lib/ride";

const ES_OBJECT_ID = /^[a-f\d]{24}$/i;

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!ES_OBJECT_ID.test(id)) {
    return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = rideSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "datos_invalidos", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const existente = await prisma.ride.findUnique({ where: { id } });
  if (!existente) {
    return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
  }

  const ride = await prisma.ride.update({ where: { id }, data: aRideData(parsed.data) });

  return NextResponse.json({ ride });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!ES_OBJECT_ID.test(id)) {
    return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
  }

  const existente = await prisma.ride.findUnique({ where: { id } });
  if (!existente) {
    return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
  }

  await prisma.ride.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
