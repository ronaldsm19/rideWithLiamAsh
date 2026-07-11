import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { siteConfigSchema, type SiteConfigInput } from "@/lib/validation";

function limpiar(valor: string | undefined | null): string | null {
  const texto = (valor ?? "").trim();
  return texto.length ? texto : null;
}

function aSiteData(input: SiteConfigInput) {
  return {
    marca: input.marca,
    logoUrl: limpiar(input.logoUrl),
    heroTitulo: limpiar(input.heroTitulo),
    heroSubtitulo: limpiar(input.heroSubtitulo),
    heroFoto: limpiar(input.heroFoto),
    aboutTitulo: limpiar(input.aboutTitulo),
    aboutTexto: input.aboutTexto,
    aboutFotos: input.aboutFotos,
    comunidadTexto: limpiar(input.comunidadTexto),
    whatsappNumero: limpiar(input.whatsappNumero),
    whatsappMensaje: limpiar(input.whatsappMensaje),
    instagramUrl: limpiar(input.instagramUrl),
    facebookUrl: limpiar(input.facebookUrl),
    tiktokUrl: limpiar(input.tiktokUrl),
    youtubeUrl: limpiar(input.youtubeUrl),
    wikilocUrl: limpiar(input.wikilocUrl),
  } satisfies Prisma.SiteConfigUncheckedCreateInput;
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = siteConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "datos_invalidos", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const data = aSiteData(parsed.data);
  const existente = await prisma.siteConfig.findFirst();

  const config = existente
    ? await prisma.siteConfig.update({ where: { id: existente.id }, data })
    : await prisma.siteConfig.create({ data });

  return NextResponse.json({ config });
}
