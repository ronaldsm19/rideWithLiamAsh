import { prisma } from "@/lib/prisma";
import type { SiteConfig } from "@prisma/client";

/**
 * Valores por defecto del sitio, usados antes de correr el seed o si por alguna
 * razón no existe el registro de SiteConfig. La marca es editable desde el admin.
 */
export const SITE_CONFIG_DEFAULT: SiteConfig = {
  id: "",
  marca: "Ride with Liam and Ash",
  logoUrl: null,
  heroTitulo: null,
  heroSubtitulo: null,
  heroFoto: null,
  aboutTitulo: null,
  aboutTexto: "",
  aboutFotos: [],
  comunidadTexto: null,
  whatsappNumero: null,
  whatsappMensaje: null,
  instagramUrl: null,
  facebookUrl: null,
  tiktokUrl: null,
  youtubeUrl: null,
  wikilocUrl: null,
  updatedAt: new Date(0),
};

/** Devuelve el registro singleton de configuración del sitio (o los valores por defecto). */
export async function obtenerSiteConfig(): Promise<SiteConfig> {
  const config = await prisma.siteConfig.findFirst();
  return config ?? SITE_CONFIG_DEFAULT;
}

/** Construye el link de WhatsApp (wa.me) a partir del número y mensaje configurados. */
export function construirLinkWhatsapp(numero?: string | null, mensaje?: string | null): string | null {
  if (!numero) return null;
  const soloDigitos = numero.replace(/\D/g, "");
  if (!soloDigitos) return null;
  const texto = mensaje ? `?text=${encodeURIComponent(mensaje)}` : "";
  return `https://wa.me/${soloDigitos}${texto}`;
}
