"use client";

import type { PlataformaVideo } from "@prisma/client";
import { parseVideoUrl } from "@/lib/video";

export default function VideoEmbed({
  plataforma,
  url,
  titulo,
}: {
  plataforma: PlataformaVideo;
  url: string;
  titulo?: string | null;
}) {
  const { embedUrl } = parseVideoUrl(plataforma, url);

  if (!embedUrl) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
        Ver video ↗
      </a>
    );
  }

  const vertical = plataforma === "tiktok";

  return (
    <figure className={vertical ? "mx-auto w-full max-w-[325px]" : "w-full"}>
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-line bg-black ${
          vertical ? "aspect-[9/16]" : "aspect-video"
        }`}
      >
        <iframe
          src={embedUrl}
          title={titulo ?? "Video"}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      </div>
      {titulo && <figcaption className="mt-2 text-center text-sm text-muted">{titulo}</figcaption>}
    </figure>
  );
}
