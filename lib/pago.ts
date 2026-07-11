import type { EstadoPago } from "@prisma/client";

const fmtCRC = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
  maximumFractionDigits: 0,
});

/** Formatea un monto en colones: 37000 → "₡37 000". */
export function formatearColones(monto: number): string {
  return fmtCRC.format(monto);
}

/** Lo que falta pagar (nunca negativo). */
export function montoRestante(total: number | null | undefined, pagado: number | null | undefined): number {
  return Math.max((total ?? 0) - (pagado ?? 0), 0);
}

/**
 * Sugiere un estado de pago a partir de los montos. "aparto" (depósito) queda como
 * elección manual del admin, porque no se puede distinguir de "parcial" solo por el monto.
 */
export function derivarEstadoPago(total: number | null | undefined, pagado: number): EstadoPago {
  if (total != null && total > 0 && pagado >= total) return "pagado";
  if (pagado > 0) return "parcial";
  return "sin_pagar";
}

/**
 * Pre-sugiere el monto total leyendo la respuesta de un campo tipo "select" cuya opción
 * elegida incluye el símbolo ₡ (ej. "Individual – ₡37 000" → 37000). No hardcodea precios.
 */
export function montoSugeridoDeRespuestas(
  respuestas: unknown,
  campos: { clave: string; tipo: string }[]
): number | null {
  if (!respuestas || typeof respuestas !== "object" || Array.isArray(respuestas)) return null;
  const r = respuestas as Record<string, unknown>;
  for (const campo of campos.filter((c) => c.tipo === "select")) {
    const valor = r[campo.clave];
    if (typeof valor === "string" && valor.includes("₡")) {
      const digitos = valor.replace(/[^\d]/g, "");
      if (digitos) return Number(digitos);
    }
  }
  return null;
}
