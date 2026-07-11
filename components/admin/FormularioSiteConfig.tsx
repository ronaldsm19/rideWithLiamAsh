"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { siteConfigSchema } from "@/lib/validation";
import SubidorImagenes from "@/components/admin/SubidorImagenes";

export type SiteConfigFormData = {
  marca: string;
  logoUrl: string | null;
  heroTitulo: string | null;
  heroSubtitulo: string | null;
  heroFoto: string | null;
  aboutTitulo: string | null;
  aboutTexto: string;
  aboutFotos: string[];
  comunidadTexto: string | null;
  whatsappNumero: string | null;
  whatsappMensaje: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  youtubeUrl: string | null;
  wikilocUrl: string | null;
};

const s = (v: string | null | undefined) => v ?? "";

export default function FormularioSiteConfig({ config }: { config: SiteConfigFormData }) {
  const router = useRouter();
  const [form, setForm] = useState({
    marca: s(config.marca),
    logoUrl: s(config.logoUrl),
    heroTitulo: s(config.heroTitulo),
    heroSubtitulo: s(config.heroSubtitulo),
    heroFoto: s(config.heroFoto),
    aboutTitulo: s(config.aboutTitulo),
    aboutTexto: s(config.aboutTexto),
    aboutFotos: config.aboutFotos ?? [],
    comunidadTexto: s(config.comunidadTexto),
    whatsappNumero: s(config.whatsappNumero),
    whatsappMensaje: s(config.whatsappMensaje),
    instagramUrl: s(config.instagramUrl),
    facebookUrl: s(config.facebookUrl),
    tiktokUrl: s(config.tiktokUrl),
    youtubeUrl: s(config.youtubeUrl),
    wikilocUrl: s(config.wikilocUrl),
  });
  const [error, setError] = useState<string | null>(null);
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok">("idle");

  function set<K extends keyof typeof form>(campo: K, valor: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const payload = {
      ...form,
      aboutFotos: form.aboutFotos.map((f) => f.trim()).filter(Boolean),
    };

    const parsed = siteConfigSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues.map((i) => `• ${i.message}`).join("\n"));
      return;
    }

    setEstado("enviando");
    try {
      const res = await fetch("/api/site-config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) {
        setEstado("idle");
        setError("No se pudo guardar. Intentá de nuevo.");
        return;
      }
      setEstado("ok");
      router.refresh();
      window.setTimeout(() => setEstado("idle"), 2500);
    } catch {
      setEstado("idle");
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
      {estado === "ok" && (
        <p className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-700">
          Cambios guardados ✓
        </p>
      )}

      <fieldset className="space-y-5">
        <Titulo>Marca y portada</Titulo>
        <Campo label="Nombre de la marca">
          <input className="field" value={form.marca} onChange={(e) => set("marca", e.target.value)} />
        </Campo>
        <div>
          <p className="mb-1 text-sm font-medium text-muted">Logo de la marca</p>
          <p className="mb-2 text-xs text-faint">
            Se usa en el menú, el pie de página y como ícono de la pestaña. Si lo dejás vacío, se
            muestra el logo por defecto. Ideal: PNG con fondo transparente.
          </p>
          <SubidorImagenes
            urls={form.logoUrl ? [form.logoUrl] : []}
            onChange={(a) => set("logoUrl", a[0] ?? "")}
            carpeta="sitio"
            max={1}
          />
        </div>
        <Campo label="Título del hero">
          <input className="field" value={form.heroTitulo} onChange={(e) => set("heroTitulo", e.target.value)} />
        </Campo>
        <Campo label="Subtítulo del hero">
          <textarea className="field resize-none" rows={2} value={form.heroSubtitulo} onChange={(e) => set("heroSubtitulo", e.target.value)} />
        </Campo>
        <div>
          <p className="mb-2 text-sm font-medium text-muted">Foto del hero</p>
          <SubidorImagenes
            urls={form.heroFoto ? [form.heroFoto] : []}
            onChange={(a) => set("heroFoto", a[0] ?? "")}
            carpeta="sitio"
            max={1}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <Titulo>Sobre nosotros</Titulo>
        <Campo label="Título">
          <input className="field" value={form.aboutTitulo} onChange={(e) => set("aboutTitulo", e.target.value)} />
        </Campo>
        <Campo label="Texto (usá saltos de línea para separar párrafos)">
          <textarea className="field resize-none" rows={6} value={form.aboutTexto} onChange={(e) => set("aboutTexto", e.target.value)} />
        </Campo>
        <SubidorImagenes label="Fotos del carrusel" urls={form.aboutFotos} onChange={(v) => set("aboutFotos", v)} carpeta="sitio" />
      </fieldset>

      <fieldset className="space-y-5">
        <Titulo>Comunidad / WhatsApp</Titulo>
        <Campo label="Texto de la sección comunidad">
          <textarea className="field resize-none" rows={2} value={form.comunidadTexto} onChange={(e) => set("comunidadTexto", e.target.value)} />
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo label="Número de WhatsApp (solo dígitos, con código país)">
            <input className="field" placeholder="50688887777" value={form.whatsappNumero} onChange={(e) => set("whatsappNumero", e.target.value)} />
          </Campo>
          <Campo label="Mensaje prellenado">
            <input className="field" value={form.whatsappMensaje} onChange={(e) => set("whatsappMensaje", e.target.value)} />
          </Campo>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <Titulo>Redes sociales</Titulo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo label="Instagram (URL)">
            <input className="field" value={form.instagramUrl} onChange={(e) => set("instagramUrl", e.target.value)} />
          </Campo>
          <Campo label="Facebook (URL)">
            <input className="field" value={form.facebookUrl} onChange={(e) => set("facebookUrl", e.target.value)} />
          </Campo>
          <Campo label="TikTok (URL)">
            <input className="field" value={form.tiktokUrl} onChange={(e) => set("tiktokUrl", e.target.value)} />
          </Campo>
          <Campo label="YouTube (URL)">
            <input className="field" value={form.youtubeUrl} onChange={(e) => set("youtubeUrl", e.target.value)} />
          </Campo>
          <Campo label="Wikiloc (URL del perfil)">
            <input className="field" value={form.wikilocUrl} onChange={(e) => set("wikilocUrl", e.target.value)} />
          </Campo>
        </div>
      </fieldset>

      <button type="submit" disabled={estado === "enviando"} className="btn btn-primary">
        {estado === "enviando" ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}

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
