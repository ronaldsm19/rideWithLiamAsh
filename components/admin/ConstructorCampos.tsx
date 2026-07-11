"use client";

import { useState } from "react";
import type { TipoCampo } from "@prisma/client";
import { TIPOS_CAMPO, ETIQUETAS_TIPO_CAMPO } from "@/lib/validation";

export type CampoForm = {
  etiqueta: string;
  clave: string;
  tipo: TipoCampo;
  opciones: string[];
  requerido: boolean;
  ayuda: string;
  orden: number;
  activo: boolean;
};

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

export default function ConstructorCampos({
  campos,
  onChange,
}: {
  campos: CampoForm[];
  onChange: (campos: CampoForm[]) => void;
}) {
  const [editandoIdx, setEditandoIdx] = useState<number | null>(null);

  function mover(idx: number, dir: -1 | 1) {
    const next = idx + dir;
    if (next < 0 || next >= campos.length) return;
    const copia = [...campos];
    [copia[idx], copia[next]] = [copia[next], copia[idx]];
    onChange(copia.map((c, i) => ({ ...c, orden: i + 1 })));
  }

  function actualizar(idx: number, patch: Partial<CampoForm>) {
    onChange(
      campos.map((c, i) => {
        if (i !== idx) return c;
        const updated = { ...c, ...patch };
        if (patch.etiqueta !== undefined && !c.clave) updated.clave = slugify(patch.etiqueta);
        return updated;
      })
    );
  }

  function eliminar(idx: number) {
    onChange(campos.filter((_, i) => i !== idx).map((c, i) => ({ ...c, orden: i + 1 })));
    if (editandoIdx === idx) setEditandoIdx(null);
  }

  function agregar() {
    onChange([
      ...campos,
      { etiqueta: "", clave: "", tipo: "texto", opciones: [], requerido: true, ayuda: "", orden: campos.length + 1, activo: true },
    ]);
    setEditandoIdx(campos.length);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        Preguntas extra que se le piden a cada solicitante (además de los datos de la moto). Los
        campos inactivos no aparecen en el formulario público.
      </p>

      <div className="space-y-2">
        {campos.map((campo, idx) => (
          <div
            key={idx}
            className={`rounded-xl border p-3 ${
              campo.activo ? "border-line bg-black/[0.015]" : "border-line bg-black/[0.01] opacity-60"
            }`}
          >
            <div className="flex items-start gap-2">
              <div className="flex flex-col gap-0.5 pt-0.5">
                <button type="button" onClick={() => mover(idx, -1)} disabled={idx === 0} className="rounded px-1 text-xs text-faint hover:text-fg disabled:opacity-30">▲</button>
                <button type="button" onClick={() => mover(idx, 1)} disabled={idx === campos.length - 1} className="rounded px-1 text-xs text-faint hover:text-fg disabled:opacity-30">▼</button>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-fg">{campo.etiqueta || "(sin nombre)"}</span>
                  <span className="text-xs text-faint">{ETIQUETAS_TIPO_CAMPO[campo.tipo]}</span>
                  {campo.requerido && <span className="text-xs text-accent-ink">*requerido</span>}
                </div>
                {campo.clave && <span className="text-xs text-faint">clave: {campo.clave}</span>}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button type="button" onClick={() => actualizar(idx, { activo: !campo.activo })} className="rounded-lg px-2 py-1 text-xs text-faint transition-colors hover:text-fg">
                  {campo.activo ? "Desactivar" : "Activar"}
                </button>
                <button type="button" onClick={() => setEditandoIdx(editandoIdx === idx ? null : idx)} className="btn btn-secondary btn-sm">
                  {editandoIdx === idx ? "Cerrar" : "Editar"}
                </button>
                <button type="button" onClick={() => eliminar(idx)} aria-label="Eliminar campo" className="rounded-lg px-2 py-2 text-faint transition-colors hover:bg-red-50 hover:text-red-600">✕</button>
              </div>
            </div>

            {editandoIdx === idx && (
              <div className="mt-3 grid gap-3 border-t border-line pt-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs text-faint">Etiqueta</span>
                  <input type="text" value={campo.etiqueta} onChange={(e) => actualizar(idx, { etiqueta: e.target.value })} className="field text-sm" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-faint">Clave interna (slug)</span>
                  <input type="text" value={campo.clave} onChange={(e) => actualizar(idx, { clave: e.target.value })} className="field text-sm" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-faint">Tipo</span>
                  <select value={campo.tipo} onChange={(e) => actualizar(idx, { tipo: e.target.value as TipoCampo })} className="field text-sm">
                    {TIPOS_CAMPO.map((t) => (
                      <option key={t} value={t}>
                        {ETIQUETAS_TIPO_CAMPO[t]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={campo.requerido} onChange={(e) => actualizar(idx, { requerido: e.target.checked })} className="h-4 w-4 accent-accent" />
                  <span className="text-sm text-muted">Campo requerido</span>
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs text-faint">Texto de ayuda (opcional)</span>
                  <input type="text" value={campo.ayuda} onChange={(e) => actualizar(idx, { ayuda: e.target.value })} className="field text-sm" placeholder="Ej: Ingresá el modelo exacto" />
                </label>
                {campo.tipo === "select" && (
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-xs text-faint">Opciones (una por línea)</span>
                    <textarea
                      value={campo.opciones.join("\n")}
                      onChange={(e) => actualizar(idx, { opciones: e.target.value.split("\n").map((o) => o.trim()).filter(Boolean) })}
                      rows={3}
                      className="field resize-none text-sm"
                    />
                  </label>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <button type="button" onClick={agregar} className="btn btn-secondary btn-sm">
        + Agregar campo
      </button>
    </div>
  );
}
