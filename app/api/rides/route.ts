import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rideSchema } from "@/lib/validation";
import { aRideData } from "@/lib/ride";

export async function POST(request: NextRequest) {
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

  const ride = await prisma.ride.create({ data: aRideData(parsed.data) });

  return NextResponse.json({ ride }, { status: 201 });
}
