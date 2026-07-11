import type { PlataformaVideo } from "@prisma/client";

export type VideoEmbed = {
  plataforma: PlataformaVideo;
  id: string | null;
  embedUrl: string | null;
};

function extraerIdYoutube(url: string): string | null {
  const patrones = [
    /(?:youtube\.com\/watch\?[^#]*\bv=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const patron of patrones) {
    const match = url.match(patron);
    if (match) return match[1];
  }
  return null;
}

function extraerIdTiktok(url: string): string | null {
  const match =
    url.match(/\/video\/(\d+)/) ||
    url.match(/\/embed\/v2\/(\d+)/) ||
    url.match(/\/embed\/(\d+)/);
  return match ? match[1] : null;
}

/**
 * Convierte un link de YouTube o TikTok en una URL embebible para un <iframe>.
 * Devuelve embedUrl === null si el link no tiene un formato reconocible.
 */
export function parseVideoUrl(plataforma: PlataformaVideo, url: string): VideoEmbed {
  if (plataforma === "youtube") {
    const id = extraerIdYoutube(url);
    return { plataforma, id, embedUrl: id ? `https://www.youtube-nocookie.com/embed/${id}` : null };
  }
  const id = extraerIdTiktok(url);
  return { plataforma, id, embedUrl: id ? `https://www.tiktok.com/embed/v2/${id}` : null };
}
