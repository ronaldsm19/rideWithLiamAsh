"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { TipoCampo } from "@prisma/client";
import { rideSchema, DIFICULTADES, ETIQUETAS_DIFICULTAD, PLATAFORMAS_VIDEO } from "@/lib/validation";
import SubidorImagenes from "@/components/admin/SubidorImagenes";
import ConstructorCampos, { type CampoForm, slugify } from "@/components/admin/ConstructorCampos";
import EditorMapaRutaCliente from "@/components/admin/EditorMapaRutaCliente";
import { SeccionColapsable, BarraGuardar, ListaTexto } from "@/components/admin/ui";

type VideoForm = { plataforma: "youtube" | "tiktok"; url: string; titulo: string };
type ParadaForm = { nombre: string; descripcion: string; lat: string; lng: string; orden: number; fotos: string[] };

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
  montoApartado: number | null;
  fechaLimitePago: string | Date | null;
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
  incluye: string[];
  noIncluye: string[];
  requisitos: string[];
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
    montoApartado: n(ride?.montoApartado),
    fechaLimitePago: ride?.fechaLimitePago ? new Date(ride.fechaLimitePago).toISOString().slice(0, 10) : "",
    fotos: ride?.fotos ?? [],
    videos: (ride?.videos ?? []).map((v) => ({ plataforma: v.plataforma, url: v.url, titulo: s(v.titulo) })) as VideoForm[],
    paradas: (ride?.paradas ?? []).map((p) => ({
      nombre: p.nombre,
      descripcion: s(p.descripcion),
      lat: String(p.lat),
      lng: String(p.lng),
      orden: p.orden,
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
    incluye: ride?.incluye ?? [],
    noIncluye: ride?.noIncluye ?? [],
    requisitos: ride?.requisitos ?? [],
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
      montoApartado: num(form.montoApartado),
      // Mediodía UTC para que la fecha se muestre correcta en Costa Rica (UTC-6).
      fechaLimitePago: form.fechaLimitePago ? `${form.fechaLimitePago}T12:00:00.000Z` : undefined,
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
          orden: i + 1,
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
      incluye: form.incluye.map((t) => t.trim()).filter(Boolean),
      noIncluye: form.noIncluye.map((t) => t.trim()).filter(Boolean),
      requisitos: form.requisitos.map((t) => t.trim()).filter(Boolean),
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
    <form onSubmit={manejarEnvio} className="space-y-4">
      {error && (
        <p className="whitespace-pre-line rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Datos básicos */}
      <SeccionColapsable numero={1} titulo="Datos del ride">
        <div className="space-y-5">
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
        </div>
      </SeccionColapsable>

      {/* Ruta */}
      <SeccionColapsable numero={2} titulo="Ruta y mapa (opcional)">
        <div className="space-y-5">
        <p className="text-sm text-muted">
          Elegí un punto en el panel y hacé clic en el mapa para ubicarlo. Agregá las paradas que
          quieras. Dejalo vacío si es un ride solo de fotos/videos.
        </p>
        <div className="grid gap-5 sm:grid-cols-3">
          <Campo label="Hora de salida">
            <input className="field" placeholder="07:00" value={form.horaSalida} onChange={(e) => set("horaSalida", e.target.value)} />
          </Campo>
          <Campo label="Dirección de salida">
            <input className="field" value={form.lugarSalidaDireccion} onChange={(e) => set("lugarSalidaDireccion", e.target.value)} />
          </Campo>
          <Campo label="Dirección del destino">
            <input className="field" value={form.destinoDireccion} onChange={(e) => set("destinoDireccion", e.target.value)} />
          </Campo>
        </div>

        <EditorMapaRutaCliente
          value={{
            salidaNombre: form.lugarSalidaNombre,
            salidaLat: form.salidaLat,
            salidaLng: form.salidaLng,
            destinoNombre: form.destinoNombre,
            destinoLat: form.destinoLat,
            destinoLng: form.destinoLng,
            paradas: form.paradas,
          }}
          onChange={(patch) =>
            setForm((prev) => ({
              ...prev,
              ...(patch.salidaNombre !== undefined && { lugarSalidaNombre: patch.salidaNombre }),
              ...(patch.salidaLat !== undefined && { salidaLat: patch.salidaLat }),
              ...(patch.salidaLng !== undefined && { salidaLng: patch.salidaLng }),
              ...(patch.destinoNombre !== undefined && { destinoNombre: patch.destinoNombre }),
              ...(patch.destinoLat !== undefined && { destinoLat: patch.destinoLat }),
              ...(patch.destinoLng !== undefined && { destinoLng: patch.destinoLng }),
              ...(patch.paradas !== undefined && { paradas: patch.paradas }),
            }))
          }
        />

        <FotosPorParada paradas={form.paradas} onChange={(paradas) => set("paradas", paradas)} carpeta={carpeta} />
        </div>
      </SeccionColapsable>

      {/* Inscripciones */}
      <SeccionColapsable numero={3} titulo="Inscripciones">
        <div className="space-y-5">
        <label className="flex items-center gap-3 text-sm text-fg">
          <input type="checkbox" checked={form.tomaInscripciones} onChange={(e) => set("tomaInscripciones", e.target.checked)} className="h-4 w-4 accent-accent" />
          Este ride recibe inscripciones
        </label>
        {form.tomaInscripciones && (
          <div className="grid gap-5 sm:grid-cols-3">
            <Campo label="Cupo máximo">
              <input type="number" className="field" value={form.cuposMax} onChange={(e) => set("cuposMax", e.target.value)} />
            </Campo>
            <Campo label="Monto para apartar (₡)">
              <input type="number" className="field" placeholder="10000" value={form.montoApartado} onChange={(e) => set("montoApartado", e.target.value)} />
            </Campo>
            <Campo label="Fecha límite de pago">
              <input type="date" className="field" value={form.fechaLimitePago} onChange={(e) => set("fechaLimitePago", e.target.value)} />
            </Campo>
          </div>
        )}
        </div>
      </SeccionColapsable>

      {/* Media */}
      <SeccionColapsable numero={4} titulo="Qué incluye, qué no y requisitos">
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-medium text-muted">Qué incluye la inscripción</p>
            <ListaTexto items={form.incluye} onChange={(v) => set("incluye", v)} placeholder="Ej: Almuerzo del día 1" />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-muted">Qué NO incluye</p>
            <ListaTexto items={form.noIncluye} onChange={(v) => set("noIncluye", v)} placeholder="Ej: Tienda de acampar" />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-muted">Requisitos mínimos para el ride</p>
            <ListaTexto items={form.requisitos} onChange={(v) => set("requisitos", v)} placeholder="Ej: Cilindrada mínima 300 cc" />
          </div>
        </div>
      </SeccionColapsable>

      <SeccionColapsable numero={5} titulo="Fotos y videos">
        <div className="space-y-5">
        <SubidorImagenes
          label="Fotos del ride (subilas desde tu disco o pegá una URL)"
          urls={form.fotos}
          onChange={(fotos) => set("fotos", fotos)}
          carpeta={carpeta}
        />
        <EditorVideos videos={form.videos} onChange={(videos) => set("videos", videos)} />
        </div>
      </SeccionColapsable>

      {/* Campos personalizados del formulario de inscripción */}
      <SeccionColapsable numero={6} titulo="Campos personalizados del formulario">
        <div className="space-y-5">
        <ConstructorCampos campos={form.campos} onChange={(campos) => set("campos", campos)} />
        </div>
      </SeccionColapsable>

      <BarraGuardar>
        <button type="submit" disabled={enviando} className="btn btn-primary">
          {enviando ? "Guardando…" : editar ? "Guardar cambios" : "Crear ride"}
        </button>
        <button type="button" onClick={() => router.push("/admin/rides")} className="btn btn-secondary">
          Cancelar
        </button>
        {editar && (
          <a href={`/rides/${ride!.id}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm ml-auto">
            Vista previa ↗
          </a>
        )}
      </BarraGuardar>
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

function FotosPorParada({
  paradas,
  onChange,
  carpeta,
}: {
  paradas: ParadaForm[];
  onChange: (v: ParadaForm[]) => void;
  carpeta: string;
}) {
  if (!paradas.some((p) => p.nombre.trim())) return null;

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-muted">Fotos por parada (opcional)</p>
      <div className="space-y-4">
        {paradas.map((p, i) =>
          p.nombre.trim() ? (
            <div key={i} className="rounded-xl border border-line bg-black/[0.015] p-3">
              <p className="mb-2 text-sm font-medium text-fg">{p.nombre}</p>
              <SubidorImagenes
                urls={p.fotos}
                onChange={(fotos) => onChange(paradas.map((pp, j) => (j === i ? { ...pp, fotos } : pp)))}
                carpeta={carpeta}
              />
            </div>
          ) : null
        )}
      </div>
    </div>
  );
}

/* ---------- Bits ---------- */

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
