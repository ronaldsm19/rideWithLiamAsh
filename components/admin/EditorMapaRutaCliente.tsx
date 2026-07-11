"use client";

import dynamic from "next/dynamic";
import type { RutaValue } from "./EditorMapaRuta";

const EditorMapaRuta = dynamic(() => import("./EditorMapaRuta"), {
  ssr: false,
  loading: () => (
    <div className="shimmer flex h-[420px] w-full items-center justify-center rounded-2xl text-sm text-faint sm:h-[500px]">
      Cargando mapa…
    </div>
  ),
});

export default function EditorMapaRutaCliente(props: {
  value: RutaValue;
  onChange: (patch: Partial<RutaValue>) => void;
}) {
  return <EditorMapaRuta {...props} />;
}
