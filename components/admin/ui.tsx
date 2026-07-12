"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { EstadoPago } from "@prisma/client";
import { ETIQUETAS_PAGO } from "@/lib/validation";
import { IconChevronDown } from "@/components/ui";

/* ============================================================
   Bloques de formulario (admin)
   ============================================================ */

export function Campo({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-muted">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-red-600">{error}</span>}
    </label>
  );
}

export function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-black/[0.02] px-4 py-3 transition-colors hover:border-black/20 has-[:checked]:border-accent/50 has-[:checked]:bg-accent/[0.08]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-accent"
      />
      <span className="text-sm text-muted">{label}</span>
    </label>
  );
}

/** Sección de formulario colapsable (acordeón). Los hijos quedan montados al colapsar
 * (preserva el estado del mapa/uploads). Al abrir dispara un 'resize' para que Leaflet
 * recalcule el tamaño (invalidateSize) si la sección estaba oculta. */
export function SeccionColapsable({
  numero,
  titulo,
  defaultOpen = true,
  children,
}: {
  numero: number;
  titulo: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    return () => cancelAnimationFrame(id);
  }, [open]);

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-black/[0.015]"
      >
        <span className={`badge ${open ? "badge-dark" : "bg-black/[0.06] text-muted"}`}>{numero}</span>
        <span className="text-base font-bold text-fg sm:text-lg">{titulo}</span>
        <span className={`ml-auto text-muted transition-transform ${open ? "rotate-180" : ""}`}>
          <IconChevronDown />
        </span>
      </button>
      <div className={open ? "border-t border-line px-5 py-5" : "hidden"}>{children}</div>
    </section>
  );
}

/** Barra "Guardar" pegada abajo. Va como último hijo dentro del <form> (conserva el submit nativo).
 * El form debe llevar `pb-24` para que el contenido no quede tapado. */
export function BarraGuardar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-30 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-surface/90 px-4 py-3 backdrop-blur">
      {children}
    </div>
  );
}

/* ============================================================
   Badges / pills (mono)
   ============================================================ */

type Tono = "ok" | "warn" | "danger" | "info" | "neutral" | "dark";

const TONOS: Record<Tono, string> = {
  ok: "bg-emerald-100 text-emerald-700",
  warn: "bg-amber-100 text-amber-700",
  danger: "bg-accent/10 text-accent-ink",
  info: "bg-sky-100 text-sky-700",
  neutral: "bg-black/[0.06] text-muted",
  dark: "bg-ink text-white",
};

export function Pill({ tone = "neutral", children }: { tone?: Tono; children: ReactNode }) {
  return <span className={`badge ${TONOS[tone]}`}>{children}</span>;
}

const ESTADO_TONO: Record<string, Tono> = { pendiente: "warn", aprobada: "ok", rechazada: "danger" };
const ESTADO_LABEL: Record<string, string> = {
  pendiente: "Pendiente",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
};

export function EstadoBadge({ estado }: { estado: "pendiente" | "aprobada" | "rechazada" }) {
  return <Pill tone={ESTADO_TONO[estado]}>{ESTADO_LABEL[estado]}</Pill>;
}

const PAGO_TONO: Record<EstadoPago, Tono> = {
  sin_pagar: "neutral",
  aparto: "info",
  parcial: "warn",
  pagado: "ok",
};

export function PagoBadge({ estadoPago }: { estadoPago: EstadoPago }) {
  return <Pill tone={PAGO_TONO[estadoPago]}>{ETIQUETAS_PAGO[estadoPago]}</Pill>;
}

/* ============================================================
   Avatar con iniciales
   ============================================================ */

export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  const txt = (partes[0]?.[0] ?? "") + (partes[1]?.[0] ?? "");
  return txt.toUpperCase() || "?";
}

export function Avatar({ nombre, className = "" }: { nombre: string; className?: string }) {
  return (
    <span
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--color-track)] text-xs font-bold text-muted ${className}`}
    >
      {iniciales(nombre)}
    </span>
  );
}

/* ============================================================
   Editor de lista de texto (incluye / no incluye / requisitos, etc.)
   ============================================================ */

export function ListaTexto({
  items,
  onChange,
  placeholder,
}: {
  items: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex gap-2">
          <input
            className="field"
            value={it}
            placeholder={placeholder}
            onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            aria-label="Quitar"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-muted transition-colors hover:border-red-300 hover:text-red-600"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M6 18 18 6" />
            </svg>
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ""])}
        className="rounded-full border border-line bg-black/[0.03] px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-black/20 hover:text-fg"
      >
        + Agregar
      </button>
    </div>
  );
}
