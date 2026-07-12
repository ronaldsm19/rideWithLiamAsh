"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BotonCerrarSesion({
  className = "btn-secondary btn-sm",
}: {
  className?: string;
}) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);

  async function cerrarSesion() {
    setEnviando(true);
    await fetch("/api/auth", { method: "DELETE" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <button onClick={cerrarSesion} disabled={enviando} className={className}>
      {enviando ? "Saliendo…" : "Cerrar sesión"}
    </button>
  );
}
