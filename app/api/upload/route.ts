import { NextRequest, NextResponse } from "next/server";
import { obtenerSupabase, STORAGE_BUCKET, STORAGE_PREFIX, supabaseConfigurado } from "@/lib/supabase";

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  if (!supabaseConfigurado) {
    return NextResponse.json(
      { error: "Supabase no está configurado. Completá NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en .env." },
      { status: 503 }
    );
  }

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "FormData inválido" }, { status: 400 });

  const file = form.get("file") as File | null;
  const carpeta = (form.get("carpeta") as string | null) ?? "fotos";

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No se encontró el archivo" }, { status: 400 });
  }
  if (!TIPOS_PERMITIDOS.includes(file.type)) {
    return NextResponse.json({ error: "Solo se permiten imágenes JPG, PNG, WEBP o GIF." }, { status: 422 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "El archivo supera el límite de 5 MB." }, { status: 422 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const carpetaLimpia = carpeta.replace(/[^a-z0-9-]/gi, "-");
  const nombre = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const path = `${STORAGE_PREFIX}/${carpetaLimpia}/${nombre}`;

  const supabase = obtenerSupabase();
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type,
      upsert: false,
    });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  if (!supabaseConfigurado) {
    return NextResponse.json({ ok: true });
  }

  const body = await request.json().catch(() => ({}));
  const { url } = body as { url?: string };
  if (!url) return NextResponse.json({ error: "URL requerida" }, { status: 400 });

  const marker = `/object/public/${STORAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  // Si la URL no es de este bucket (p. ej. una URL externa pegada), no hay nada que borrar.
  if (idx === -1) return NextResponse.json({ ok: true });

  const path = url.slice(idx + marker.length);
  const { error } = await obtenerSupabase().storage.from(STORAGE_BUCKET).remove([path]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
