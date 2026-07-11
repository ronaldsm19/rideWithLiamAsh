"use client";

import { useRef, useState } from "react";

/**
 * Uploader genérico de imágenes: sube archivos a Supabase (/api/upload) o permite
 * pegar una URL. Trabaja sobre una lista de URLs + onChange, así el form padre la
 * guarda junto con el resto (ride o site config). No hace PATCH por su cuenta.
 */
export default function SubidorImagenes({
  urls,
  onChange,
  carpeta,
  label,
  max,
}: {
  urls: string[];
  onChange: (urls: string[]) => void;
  carpeta: string;
  label?: string;
  max?: number;
}) {
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urlPegar, setUrlPegar] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const lleno = max != null && urls.length >= max;

  async function subir(file: File) {
    setError(null);
    setSubiendo(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("carpeta", carpeta);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error ?? "No se pudo subir la imagen.");
        return;
      }
      const { url } = await res.json();
      onChange([...urls, url]);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setSubiendo(false);
    }
  }

  function quitar(url: string) {
    onChange(urls.filter((u) => u !== url));
    // Borrado best-effort en Supabase (si la URL es del bucket).
    fetch("/api/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    }).catch(() => {});
  }

  function agregarUrl() {
    const u = urlPegar.trim();
    if (!u) return;
    onChange([...urls, u]);
    setUrlPegar("");
  }

  return (
    <div>
      {label && <p className="mb-2 text-sm font-medium text-muted">{label}</p>}

      {urls.length > 0 && (
        <div className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {urls.map((url, i) => (
            <div key={`${url}-${i}`} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-bg-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => quitar(url)}
                aria-label="Quitar imagen"
                className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-600"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {!lleno && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={subiendo}
            className="btn btn-secondary btn-sm shrink-0"
          >
            {subiendo ? "Subiendo…" : "⬆ Subir imagen"}
          </button>
          <span className="text-xs text-faint">o</span>
          <div className="flex flex-1 gap-2">
            <input
              className="field"
              placeholder="pegá una URL de imagen…"
              value={urlPegar}
              onChange={(e) => setUrlPegar(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  agregarUrl();
                }
              }}
            />
            <button type="button" onClick={agregarUrl} className="btn btn-secondary btn-sm shrink-0">
              Agregar
            </button>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) subir(f);
          e.target.value = "";
        }}
      />

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
