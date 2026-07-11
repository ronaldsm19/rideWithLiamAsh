"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { TipoCampo } from "@prisma/client";
import { rideSchema, DIFICULTADES, ETIQUETAS_DIFICULTAD, PLATAFORMAS_VIDEO } from "@/lib/validation";
import SubidorImagenes from "@/components/admin/SubidorImagenes";
import ConstructorCampos, { type CampoForm, slugify } from "@/components/admin/ConstructorCampos";

type VideoForm = { plataforma: "youtube" | "tiktok"; url: string; titulo: string };
type ParadaForm = { nombre: string; descripcion: string; lat: string; lng: string; orden: string; fotos: string[] };

export type RideFormData = {
  id: string;
  titulo: string;
  descripcion: string;
  descripcionLarga: string | null;
  fecha: string | Date;
  estado: "proximo" | "pasado";
  publicado: boolean;
  dificultad: "facil" | "moderada" | "dificil" | null;
  distanciaKm: number | null;
  horaSalida: string | null;
  lugarSalidaNombre: string | null;
  lugarSalidaDireccion: string | null;
  salidaLat: number | null;
  salidaLng: number | null;
  destinoNombre: string | null;
  destinoDireccion: string | null;
  destinoLat: number | null;
  destinoLng: number | null;
  tomaInscripciones: boolean;
  cuposMax: number | null;
  fotos: string[];
  videos: { plataforma: "youtube" | "tiktok"; url: string; titulo: string | null }[];
  paradas: { nombre: string; descripcion: string | null; lat: number; lng: number; orden: number; fotos: string[] }[];
  campos: {
    etiqueta: string;
    clave: string;
    tipo: TipoCampo;
    opciones: string[];
    requerido: boolean;
    ayuda: string | null;
    orden: number;
    activo: boolean;
  }[];
};

const s = (v: string | null | undefined) => v ?? "";
const n = (v: number | null | undefined) => (v == null ? "" : String(v));

function estadoInicial(ride?: RideFormData) {
  return {
    titulo: s(ride?.titulo),
    descripcion: s(ride?.descripcion),
    descripcionLarga: s(ride?.descripcionLarga),
    fecha: ride?.fecha ? new Date(ride.fecha).toISOString().slice(0, 10) : "",
    estado: ride?.estado ?? "proximo",
    publicado: ride?.publicado ?? true,
    dificultad: ride?.dificultad ?? "",
    distanciaKm: n(ride?.distanciaKm),
    horaSalida: s(ride?.horaSalida),
    lugarSalidaNombre: s(ride?.lugarSalidaNombre),
    lugarSalidaDireccion: s(ride?.lugarSalidaDireccion),
    salidaLat: n(ride?.salidaLat),
    salidaLng: n(ride?.salidaLng),
    destinoNombre: s(ride?.destinoNombre),
    destinoDireccion: s(ride?.destinoDireccion),
    destinoLat: n(ride?.destinoLat),
    destinoLng: n(ride?.destinoLng),
    tomaInscripciones: ride?.tomaInscripciones ?? false,
    cuposMax: n(ride?.cuposMax),
    fotos: ride?.fotos ?? [],
    videos: (ride?.videos ?? []).map((v) => ({ plataforma: v.plataforma, url: v.url, titulo: s(v.titulo) })) as VideoForm[],
    paradas: (ride?.paradas ?? []).map((p) => ({
      nombre: p.nombre,
      descripcion: s(p.descripcion),
      lat: String(p.lat),
      lng: String(p.lng),
      orden: String(p.orden),
      fotos: p.fotos,
    })) as ParadaForm[],
    campos: (ride?.campos ?? []).map((c) => ({
      etiqueta: c.etiqueta,
      clave: c.clave,
      tipo: c.tipo,
      opciones: c.opciones,
      requerido: c.requerido,
      ayuda: s(c.ayuda),
      orden: c.orden,
      activo: c.activo,
    })) as CampoForm[],
  };
}

export default function FormularioRide({ ride }: { ride?: RideFormData }) {
  const router = useRouter();
  const [form, setForm] = useState(() => estadoInicial(ride));
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const editar = Boolean(ride);
  const carpeta = ride ? `ride-${ride.id}` : "ride-nuevo";
  function set<K extends keyof typeof form>(campo: K, valor: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  const str = (v: string) => (v.trim() === "" ? undefined : v.trim());
  const num = (v: string) => (v.trim() === "" ? undefined : Number(v));

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const payload = {
      titulo: form.titulo,
      descripcion: form.descripcion,
      descripcionLarga: str(form.descripcionLarga),
      fecha: form.fecha,
      estado: form.estado,
      publicado: form.publicado,
      dificultad: form.dificultad === "" ? undefined : form.dificultad,
      distanciaKm: num(form.distanciaKm),
      horaSalida: str(form.horaSalida),
      lugarSalidaNombre: str(form.lugarSalidaNombre),
      lugarSalidaDireccion: str(form.lugarSalidaDireccion),
      salidaLat: num(form.salidaLat),
      salidaLng: num(form.salidaLng),
      destinoNombre: str(form.destinoNombre),
      destinoDireccion: str(form.destinoDireccion),
      destinoLat: num(form.destinoLat),
      destinoLng: num(form.destinoLng),
      tomaInscripciones: form.tomaInscripciones,
      cuposMax: num(form.cuposMax),
      fotos: form.fotos.map((f) => f.trim()).filter(Boolean),
      videos: form.videos
        .filter((v) => v.url.trim())
        .map((v) => ({ plataforma: v.plataforma, url: v.url.trim(), titulo: str(v.titulo) })),
      paradas: form.paradas
        .filter((p) => p.nombre.trim())
        .map((p, i) => ({
          nombre: p.nombre.trim(),
          descripcion: str(p.descripcion),
          lat: Number(p.lat),
          lng: Number(p.lng),
          orden: p.orden.trim() === "" ? i + 1 : Number(p.orden),
          fotos: p.fotos.map((f) => f.trim()).filter(Boolean),
        })),
      campos: form.campos
        .filter((c) => c.etiqueta.trim())
        .map((c, i) => ({
          etiqueta: c.etiqueta.trim(),
          clave: c.clave.trim() || slugify(c.etiqueta),
          tipo: c.tipo,
          opciones: c.tipo === "select" ? c.opciones : [],
          requerido: c.requerido,
          ayuda: str(c.ayuda),
          orden: i + 1,
          activo: c.activo,
        })),
    };

    const parsed = rideSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues.map((i) => `• ${i.message}`).join("\n"));
      return;
    }

    setEnviando(true);
    try {
      const url = editar ? `/api/rides/${ride!.id}` : "/api/rides";
      const res = await fetch(url, {
        method: editar ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) {
        setEnviando(false);
        setError("No se pudo guardar el ride. Revisá los datos e intentá de nuevo.");
        return;
      }
      router.push("/admin/rides");
      router.refresh();
    } catch {
      setEnviando(false);
      setError("No se pudo conectar con el servidor.");
    }
  }

  return (
    <form onSubmit={manejarEnvio} className="space-y-8">
      {error && (
        <p className="whitespace-pre-line rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Datos básicos */}
      <fieldset className="space-y-5">
        <Titulo>Datos del ride</Titulo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo label="Título">
            <input className="field" value={form.titulo} onChange={(e) => set("titulo", e.target.value)} />
          </Campo>
          <Campo label="Fecha">
            <input type="date" className="field" value={form.fecha} onChange={(e) => set("fecha", e.target.value)} />
          </Campo>
        </div>
        <Campo label="Descripción corta (para las tarjetas)">
          <textarea className="field resize-none" rows={2} value={form.descripcion} onChange={(e) => set("descripcion", e.target.value)} />
        </Campo>
        <Campo label="Descripción larga (opcional)">
          <textarea className="field resize-none" rows={4} value={form.descripcionLarga} onChange={(e) => set("descripcionLarga", e.target.value)} />
        </Campo>
        <div className="grid gap-5 sm:grid-cols-3">
          <Campo label="Estado">
            <select className="field" value={form.estado} onChange={(e) => set("estado", e.target.value as "proximo" | "pasado")}>
              <option value="proximo">Próximo</option>
              <option value="pasado">Realizado</option>
            </select>
          </Campo>
          <Campo label="Dificultad">
            <select className="field" value={form.dificultad} onChange={(e) => set("dificultad", e.target.value as typeof form.dificultad)}>
              <option value="">— Sin especificar —</option>
              {DIFICULTADES.map((d) => (
                <option key={d} value={d}>
                  {ETIQUETAS_DIFICULTAD[d]}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Distancia (km)">
            <input type="number" className="field" value={form.distanciaKm} onChange={(e) => set("distanciaKm", e.target.value)} />
          </Campo>
        </div>
        <label className="flex items-center gap-3 text-sm text-fg">
          <input type="checkbox" checked={form.publicado} onChange={(e) => set("publicado", e.target.checked)} className="h-4 w-4 accent-accent" />
          Publicado (visible en el sitio)
        </label>
      </fieldset>

      {/* Ruta */}
      <fieldset className="space-y-5">
        <Titulo>Ruta y mapa (opcional)</Titulo>
        <p className="text-sm text-muted">
          Completá salida y destino (nombre + coordenadas) para mostrar el mapa. Dejalo vacío si es un ride solo de fotos/videos.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo label="Hora de salida">
            <input className="field" placeholder="07:00" value={form.horaSalida} onChange={(e) => set("horaSalida", e.target.value)} />
          </Campo>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo label="Punto de salida (nombre)">
            <input className="field" value={form.lugarSalidaNombre} onChange={(e) => set("lugarSalidaNombre", e.target.value)} />
          </Campo>
          <Campo label="Dirección de salida">
            <input className="field" value={form.lugarSalidaDireccion} onChange={(e) => set("lugarSalidaDireccion", e.target.value)} />
          </Campo>
          <Campo label="Salida — latitud">
            <input className="field" placeholder="9.9355" value={form.salidaLat} onChange={(e) => set("salidaLat", e.target.value)} />
          </Campo>
          <Campo label="Salida — longitud">
            <input className="field" placeholder="-84.1413" value={form.salidaLng} onChange={(e) => set("salidaLng", e.target.value)} />
          </Campo>
          <Campo label="Destino (nombre)">
            <input className="field" value={form.destinoNombre} onChange={(e) => set("destinoNombre", e.target.value)} />
          </Campo>
          <Campo label="Dirección del destino">
            <input className="field" value={form.destinoDireccion} onChange={(e) => set("destinoDireccion", e.target.value)} />
          </Campo>
          <Campo label="Destino — latitud">
            <input className="field" value={form.destinoLat} onChange={(e) => set("destinoLat", e.target.value)} />
          </Campo>
          <Campo label="Destino — longitud">
            <input className="field" value={form.destinoLng} onChange={(e) => set("destinoLng", e.target.value)} />
          </Campo>
        </div>
        <EditorParadas paradas={form.paradas} onChange={(paradas) => set("paradas", paradas)} carpeta={carpeta} />
      </fieldset>

      {/* Inscripciones */}
      <fieldset className="space-y-5">
        <Titulo>Inscripciones</Titulo>
        <label className="flex items-center gap-3 text-sm text-fg">
          <input type="checkbox" checked={form.tomaInscripciones} onChange={(e) => set("tomaInscripciones", e.target.checked)} className="h-4 w-4 accent-accent" />
          Este ride recibe inscripciones
        </label>
        {form.tomaInscripciones && (
          <Campo label="Cupo máximo">
            <input type="number" className="field sm:max-w-xs" value={form.cuposMax} onChange={(e) => set("cuposMax", e.target.value)} />
          </Campo>
        )}
      </fieldset>

      {/* Media */}
      <fieldset className="space-y-5">
        <Titulo>Fotos y videos</Titulo>
        <SubidorImagenes
          label="Fotos del ride (subilas desde tu disco o pegá una URL)"
          urls={form.fotos}
          onChange={(fotos) => set("fotos", fotos)}
          carpeta={carpeta}
        />
        <EditorVideos videos={form.videos} onChange={(videos) => set("videos", videos)} />
      </fieldset>

      {/* Campos personalizados del formulario de inscripción */}
      <fieldset className="space-y-5">
        <Titulo>Campos personalizados del formulario</Titulo>
        <ConstructorCampos campos={form.campos} onChange={(campos) => set("campos", campos)} />
      </fieldset>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={enviando} className="btn btn-primary">
          {enviando ? "Guardando…" : editar ? "Guardar cambios" : "Crear ride"}
        </button>
        <button type="button" onClick={() => router.push("/admin/rides")} className="btn btn-secondary">
          Cancelar
        </button>
      </div>
    </form>
  );
}

/* ---------- Sub-editores ---------- */

function EditorVideos({ videos, onChange }: { videos: VideoForm[]; onChange: (v: VideoForm[]) => void }) {
  const actualizar = (i: number, patch: Partial<VideoForm>) =>
    onChange(videos.map((v, j) => (j === i ? { ...v, ...patch } : v)));

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-muted">Videos (YouTube o TikTok)</p>
      <div className="space-y-3">
        {videos.map((v, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[8rem_1fr_1fr_auto]">
            <select className="field" value={v.plataforma} onChange={(e) => actualizar(i, { plataforma: e.target.value as "youtube" | "tiktok" })}>
              {PLATAFORMAS_VIDEO.map((p) => (
                <option key={p} value={p}>
                  {p === "youtube" ? "YouTube" : "TikTok"}
                </option>
              ))}
            </select>
            <input className="field" placeholder="Link del video" value={v.url} onChange={(e) => actualizar(i, { url: e.target.value })} />
            <input className="field" placeholder="Título (opcional)" value={v.titulo} onChange={(e) => actualizar(i, { titulo: e.target.value })} />
            <BotonQuitar onClick={() => onChange(videos.filter((_, j) => j !== i))} />
          </div>
        ))}
      </div>
      <BotonAgregar label="Agregar video" onClick={() => onChange([...videos, { plataforma: "youtube", url: "", titulo: "" }])} />
    </div>
  );
}

function EditorParadas({
  paradas,
  onChange,
  carpeta,
}: {
  paradas: ParadaForm[];
  onChange: (v: ParadaForm[]) => void;
  carpeta: string;
}) {
  const actualizar = (i: number, patch: Partial<ParadaForm>) =>
    onChange(paradas.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-muted">Paradas intermedias</p>
      <div className="space-y-3">
        {paradas.map((p, i) => (
          <div key={i} className="rounded-xl border border-line bg-black/[0.015] p-3">
            <div className="grid gap-2 sm:grid-cols-[1fr_6rem_6rem_5rem_auto]">
              <input className="field" placeholder="Nombre de la parada" value={p.nombre} onChange={(e) => actualizar(i, { nombre: e.target.value })} />
              <input className="field" placeholder="Lat" value={p.lat} onChange={(e) => actualizar(i, { lat: e.target.value })} />
              <input className="field" placeholder="Lng" value={p.lng} onChange={(e) => actualizar(i, { lng: e.target.value })} />
              <input className="field" placeholder="Orden" value={p.orden} onChange={(e) => actualizar(i, { orden: e.target.value })} />
              <BotonQuitar onClick={() => onChange(paradas.filter((_, j) => j !== i))} />
            </div>
            <input
              className="field mt-2"
              placeholder="Descripción (opcional)"
              value={p.descripcion}
              onChange={(e) => actualizar(i, { descripcion: e.target.value })}
            />
            <div className="mt-3">
              <SubidorImagenes
                label="Fotos de la parada"
                urls={p.fotos}
                onChange={(fotos) => actualizar(i, { fotos })}
                carpeta={carpeta}
              />
            </div>
          </div>
        ))}
      </div>
      <BotonAgregar
        label="Agregar parada"
        onClick={() => onChange([...paradas, { nombre: "", descripcion: "", lat: "", lng: "", orden: String(paradas.length + 1), fotos: [] }])}
      />
    </div>
  );
}

/* ---------- Bits ---------- */

function Titulo({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-semibold text-fg">{children}</h2>;
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

function BotonAgregar({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mt-3 rounded-full border border-line bg-black/[0.03] px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-black/20 hover:text-fg">
      + {label}
    </button>
  );
}

function BotonQuitar({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Quitar" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-muted transition-colors hover:border-red-300 hover:text-red-600">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M6 6l12 12M6 18 18 6" />
      </svg>
    </button>
  );
}
