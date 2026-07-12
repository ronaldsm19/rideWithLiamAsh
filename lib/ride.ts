import type { Prisma } from "@prisma/client";
import type { RideInput } from "@/lib/validation";

function limpiarTexto(valor: string | undefined | null): string | null {
  const texto = (valor ?? "").trim();
  return texto.length ? texto : null;
}

/** Convierte la salida validada de `rideSchema` en el shape que espera Prisma (normaliza "" → null). */
export function aRideData(input: RideInput) {
  return {
    titulo: input.titulo,
    descripcion: input.descripcion,
    descripcionLarga: limpiarTexto(input.descripcionLarga),
    fecha: input.fecha,
    estado: input.estado,
    publicado: input.publicado,
    dificultad: input.dificultad ?? null,
    distanciaKm: input.distanciaKm ?? null,
    horaSalida: limpiarTexto(input.horaSalida),
    lugarSalidaNombre: limpiarTexto(input.lugarSalidaNombre),
    lugarSalidaDireccion: limpiarTexto(input.lugarSalidaDireccion),
    salidaLat: input.salidaLat ?? null,
    salidaLng: input.salidaLng ?? null,
    destinoNombre: limpiarTexto(input.destinoNombre),
    destinoDireccion: limpiarTexto(input.destinoDireccion),
    destinoLat: input.destinoLat ?? null,
    destinoLng: input.destinoLng ?? null,
    paradas: input.paradas.map((p) => ({
      nombre: p.nombre,
      descripcion: limpiarTexto(p.descripcion),
      lat: p.lat,
      lng: p.lng,
      fotos: p.fotos,
      orden: p.orden,
    })),
    tomaInscripciones: input.tomaInscripciones,
    cuposMax: input.cuposMax ?? null,
    montoApartado: input.montoApartado ?? null,
    fechaLimitePago: input.fechaLimitePago ?? null,
    fotos: input.fotos,
    videos: input.videos.map((v) => ({
      plataforma: v.plataforma,
      url: v.url,
      titulo: limpiarTexto(v.titulo),
    })),
    campos: input.campos.map((c) => ({
      etiqueta: c.etiqueta,
      clave: c.clave,
      tipo: c.tipo,
      opciones: c.opciones,
      requerido: c.requerido,
      ayuda: limpiarTexto(c.ayuda),
      orden: c.orden,
      activo: c.activo,
    })),
    incluye: input.incluye,
    noIncluye: input.noIncluye,
    requisitos: input.requisitos,
  } satisfies Prisma.RideUncheckedCreateInput;
}
