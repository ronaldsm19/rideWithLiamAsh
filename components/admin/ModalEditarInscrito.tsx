"use client";

import { useState } from "react";
import type { TipoCampo } from "@prisma/client";
import { solicitudSchema } from "@/lib/validation";

const editarSchema = solicitudSchema.omit({ rideId: true });

export type CampoInscripcion = {
  etiqueta: string;
  clave: string;
  tipo: TipoCampo;
  opciones: string[];
  requerido: boolean;
  ayuda: string | null;
};

export type InscritoEditable = {
  nombreCompleto: string;
  correo: string;
  marcaMoto: string;
  modeloMoto: string;
  cilindrada: number;
  aniosExperiencia: number;
  licenciaVigente: boolean;
  equipoCasco: boolean;
  equipoGuantes: boolean;
  equipoChaqueta: boolean;
  respuestas?: unknown;
};

type FormState = {
  nombreCompleto: string;
  correo: string;
  marcaMoto: string;
  modeloMoto: string;
  cilindrada: string;
  aniosExperiencia: string;
  licenciaVigente: boolean;
  equipoCasco: boolean;
  equipoGuantes: boolean;
  equipoChaqueta: boolean;
};

function respuestasIniciales(respuestas: unknown, campos: CampoInscripcion[]) {
  const src =
    respuestas && typeof respuestas === "object" && !Array.isArray(respuestas)
      ? (respuestas as Record<string, unknown>)
      : {};
  const r: Record<string, string | boolean> = {};
  for (const c of campos) {
    const v = src[c.clave];
    if (c.tipo === "checkbox") r[c.clave] = Boolean(v);
    else r[c.clave] = v != null ? String(v) : "";
  }
  return r;
}

export default function ModalEditarInscrito({
  inscrito,
  campos,
  enviando,
  error,
  onGuardar,
  onCancelar,
}: {
  inscrito: InscritoEditable;
  campos: CampoInscripcion[];
  enviando: boolean;
  error: string | null;
  onGuardar: (datos: Record<string, unknown>) => void;
  onCancelar: () => void;
}) {
  const [form, setForm] = useState<FormState>({
    nombreCompleto: inscrito.nombreCompleto,
    correo: inscrito.correo,
    marcaMoto: inscrito.marcaMoto,
    modeloMoto: inscrito.modeloMoto,
    cilindrada: String(inscrito.cilindrada),
    aniosExperiencia: String(inscrito.aniosExperiencia),
    licenciaVigente: inscrito.licenciaVigente,
    equipoCasco: inscrito.equipoCasco,
    equipoGuantes: inscrito.equipoGuantes,
    equipoChaqueta: inscrito.equipoChaqueta,
  });
  const [resp, setResp] = useState<Record<string, string | boolean>>(() =>
    respuestasIniciales(inscrito.respuestas, campos)
  );
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [erroresCampos, setErroresCampos] = useState<Record<string, string>>({});

  function set<K extends keyof FormState>(campo: K, valor: FormState[K]) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  function guardar() {
    const erroresC: Record<string, string> = {};
    const respuestasLimpias: Record<string, string | boolean> = {};
    for (const campo of campos) {
      const val = resp[campo.clave];
      if (campo.tipo === "checkbox") {
        respuestasLimpias[campo.clave] = Boolean(val);
        if (campo.requerido && !val) erroresC[campo.clave] = "Marcá esta casilla.";
      } else {
        const texto = typeof val === "string" ? val.trim() : "";
        if (campo.requerido && !texto) erroresC[campo.clave] = "Este campo es obligatorio.";
        if (texto) respuestasLimpias[campo.clave] = texto;
      }
    }

    const payload = {
      nombreCompleto: form.nombreCompleto,
      correo: form.correo,
      marcaMoto: form.marcaMoto,
      modeloMoto: form.modeloMoto,
      licenciaVigente: form.licenciaVigente,
      cilindrada: form.cilindrada === "" ? Number.NaN : Number(form.cilindrada),
      aniosExperiencia: form.aniosExperiencia === "" ? Number.NaN : Number(form.aniosExperiencia),
      equipoCasco: form.equipoCasco,
      equipoGuantes: form.equipoGuantes,
      equipoChaqueta: form.equipoChaqueta,
      respuestas: Object.keys(respuestasLimpias).length ? respuestasLimpias : undefined,
    };

    const parsed = editarSchema.safeParse(payload);
    if (!parsed.success || Object.keys(erroresC).length > 0) {
      const nuevos: Record<string, string> = {};
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const clave = String(issue.path[0] ?? "");
          if (clave && !nuevos[clave]) nuevos[clave] = issue.message;
        }
      }
      setErrores(nuevos);
      setErroresCampos(erroresC);
      return;
    }

    setErrores({});
    setErroresCampos({});
    onGuardar(parsed.data);
  }

  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="modal-card max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-line bg-surface p-6 shadow-2xl sm:max-w-lg sm:rounded-2xl">
        <div className="mx-auto -mt-2 mb-4 h-1.5 w-10 rounded-full bg-black/15 sm:hidden" aria-hidden />
        <h2 className="text-lg font-semibold text-fg">Editar inscrito</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Campo label="Nombre completo" error={errores.nombreCompleto}>
            <input className="field" value={form.nombreCompleto} onChange={(e) => set("nombreCompleto", e.target.value)} />
          </Campo>
          <Campo label="Correo" error={errores.correo}>
            <input className="field" type="email" value={form.correo} onChange={(e) => set("correo", e.target.value)} />
          </Campo>
          <Campo label="Marca de la moto" error={errores.marcaMoto}>
            <input className="field" value={form.marcaMoto} onChange={(e) => set("marcaMoto", e.target.value)} />
          </Campo>
          <Campo label="Modelo de la moto" error={errores.modeloMoto}>
            <input className="field" value={form.modeloMoto} onChange={(e) => set("modeloMoto", e.target.value)} />
          </Campo>
          <Campo label="Cilindrada (cc)" error={errores.cilindrada}>
            <input className="field" type="number" min={0} value={form.cilindrada} onChange={(e) => set("cilindrada", e.target.value)} />
          </Campo>
          <Campo label="Años de experiencia" error={errores.aniosExperiencia}>
            <input className="field" type="number" min={0} value={form.aniosExperiencia} onChange={(e) => set("aniosExperiencia", e.target.value)} />
          </Campo>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <Checkbox label="Licencia vigente" checked={form.licenciaVigente} onChange={(v) => set("licenciaVigente", v)} />
          <Checkbox label="Casco" checked={form.equipoCasco} onChange={(v) => set("equipoCasco", v)} />
          <Checkbox label="Guantes" checked={form.equipoGuantes} onChange={(v) => set("equipoGuantes", v)} />
          <Checkbox label="Chaqueta" checked={form.equipoChaqueta} onChange={(v) => set("equipoChaqueta", v)} />
        </div>

        {campos.length > 0 && (
          <div className="mt-5 border-t border-line pt-4">
            <p className="mb-3 text-sm font-medium text-fg">Información adicional</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {campos.map((campo) => (
                <CampoPersonalizado
                  key={campo.clave}
                  campo={campo}
                  valor={resp[campo.clave]}
                  error={erroresCampos[campo.clave]}
                  onChange={(v) => setResp((p) => ({ ...p, [campo.clave]: v }))}
                />
              ))}
            </div>
          </div>
        )}

        {error && (
          <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">{error}</p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancelar} disabled={enviando} className="btn-secondary">
            Cancelar
          </button>
          <button type="button" onClick={guardar} disabled={enviando} className="btn-primary">
            {enviando ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CampoPersonalizado({
  campo,
  valor,
  error,
  onChange,
}: {
  campo: CampoInscripcion;
  valor: string | boolean | undefined;
  error?: string;
  onChange: (v: string | boolean) => void;
}) {
  if (campo.tipo === "checkbox") {
    return (
      <div className="sm:col-span-2">
        <Checkbox label={campo.requerido ? `${campo.etiqueta} *` : campo.etiqueta} checked={Boolean(valor)} onChange={onChange} />
        {error && <span className="mt-1 block text-sm text-red-600">{error}</span>}
      </div>
    );
  }

  const tipoInput =
    campo.tipo === "numero" ? "number" : campo.tipo === "email" ? "email" : campo.tipo === "telefono" ? "tel" : "text";
  const texto = typeof valor === "string" ? valor : "";

  return (
    <Campo label={campo.requerido ? `${campo.etiqueta} *` : campo.etiqueta} error={error}>
      {campo.tipo === "select" ? (
        <select className="field" value={texto} onChange={(e) => onChange(e.target.value)}>
          <option value="">— Elegí una opción —</option>
          {campo.opciones.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input className="field" type={tipoInput} value={texto} onChange={(e) => onChange(e.target.value)} />
      )}
      {campo.ayuda && <span className="mt-1 block text-xs text-faint">{campo.ayuda}</span>}
    </Campo>
  );
}

function Campo({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-muted">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-red-600">{error}</span>}
    </label>
  );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-black/[0.02] px-4 py-3 transition-colors hover:border-black/20 has-[:checked]:border-accent/50 has-[:checked]:bg-accent/[0.08]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-accent" />
      <span className="text-sm text-muted">{label}</span>
    </label>
  );
}
