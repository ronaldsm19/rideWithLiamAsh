import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Bucket de Storage donde se guardan las imágenes (configurable por env). */
export const STORAGE_BUCKET = process.env.SUPABASE_BUCKET || "ridewithliamandash";

/** Prefijo/carpeta raíz dentro del bucket para este proyecto. */
export const STORAGE_PREFIX = "ridemotos";

/** True si Supabase está configurado (hay URL + service-role key). */
export const supabaseConfigurado = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
);

let cliente: SupabaseClient | null = null;

/**
 * Devuelve el cliente admin de Supabase (creado de forma perezosa para no
 * romper la importación del módulo cuando las variables de entorno no están).
 * SOLO se usa en el servidor, en rutas API protegidas. Llamalo únicamente
 * después de verificar `supabaseConfigurado`.
 */
export function obtenerSupabase(): SupabaseClient {
  if (!cliente) {
    cliente = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
  }
  return cliente;
}
