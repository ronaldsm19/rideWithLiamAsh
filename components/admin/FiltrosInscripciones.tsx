import Link from "next/link";
import { ESTADOS_SOLICITUD, ESTADOS_PAGO, ETIQUETAS_PAGO } from "@/lib/validation";

type Conteos = {
  total: number;
  estado: Record<string, number>;
  pago: Record<string, number>;
};

const ETIQUETAS_ESTADO: Record<string, string> = {
  pendiente: "Pendientes",
  aprobada: "Aprobadas",
  rechazada: "Rechazadas",
};

/** Construye el href preservando AMBOS filtros (estado + pago) — evita que uno pise al otro. */
function construirHref(base: string, estado?: string, pago?: string) {
  const params = new URLSearchParams();
  if (estado) params.set("estado", estado);
  if (pago) params.set("pago", pago);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export default function FiltrosInscripciones({
  basePath,
  estadoActivo,
  pagoActivo,
  conteos,
}: {
  basePath: string;
  estadoActivo?: string;
  pagoActivo?: string;
  conteos: Conteos;
}) {
  return (
    <div className="space-y-3">
      <Fila
        titulo="Estado"
        activo={estadoActivo}
        opciones={[
          { valor: undefined, etiqueta: "Todos", cantidad: conteos.total },
          ...ESTADOS_SOLICITUD.map((e) => ({
            valor: e,
            etiqueta: ETIQUETAS_ESTADO[e],
            cantidad: conteos.estado[e] ?? 0,
          })),
        ]}
        href={(v) => construirHref(basePath, v, pagoActivo)}
      />
      <Fila
        titulo="Pago"
        activo={pagoActivo}
        opciones={[
          { valor: undefined, etiqueta: "Todos", cantidad: conteos.total },
          ...ESTADOS_PAGO.map((p) => ({
            valor: p,
            etiqueta: ETIQUETAS_PAGO[p],
            cantidad: conteos.pago[p] ?? 0,
          })),
        ]}
        href={(v) => construirHref(basePath, estadoActivo, v)}
      />
    </div>
  );
}

function Fila({
  titulo,
  opciones,
  activo,
  href,
}: {
  titulo: string;
  opciones: { valor: string | undefined; etiqueta: string; cantidad: number }[];
  activo?: string;
  href: (v: string | undefined) => string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 w-14 text-xs font-semibold uppercase tracking-wider text-faint">{titulo}</span>
      {opciones.map((o) => {
        const on = activo === o.valor;
        return (
          <Link
            key={o.etiqueta}
            href={href(o.valor)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
              on
                ? "bg-gradient-to-r from-accent to-accent-2 text-white shadow-[0_8px_24px_-10px_rgba(225,29,42,0.6)]"
                : "border border-line bg-black/[0.03] text-muted hover:border-black/20 hover:text-fg"
            }`}
          >
            {o.etiqueta} ({o.cantidad})
          </Link>
        );
      })}
    </div>
  );
}
