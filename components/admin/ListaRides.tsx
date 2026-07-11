"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ModalConfirmacion from "@/components/admin/ModalConfirmacion";

export type RideResumen = {
  id: string;
  titulo: string;
  fecha: string;
  estado: "proximo" | "pasado";
  publicado: boolean;
  tomaInscripciones: boolean;
  cuposMax: number | null;
  aprobadas: number;
  pendientes: number;
};

const formatoFecha = new Intl.DateTimeFormat("es-CR", {
  timeZone: "America/Costa_Rica",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export default function ListaRides({ rides }: { rides: RideResumen[] }) {
  const router = useRouter();
  const [aEliminar, setAEliminar] = useState<RideResumen | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function eliminar() {
    if (!aEliminar) return;
    setEnviando(true);
    const res = await fetch(`/api/rides/${aEliminar.id}`, { method: "DELETE" });
    setEnviando(false);
    setAEliminar(null);
    if (res.ok) router.refresh();
  }

  if (rides.length === 0) {
    return <p className="text-muted">Todavía no hay rides. Creá el primero.</p>;
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line bg-black/[0.02] text-left text-xs uppercase tracking-wide text-faint">
            <tr>
              <th className="px-4 py-3">Ride</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Inscripciones</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rides.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-fg">{r.titulo}</p>
                  {!r.publicado && <span className="text-xs text-faint">Borrador (oculto)</span>}
                </td>
                <td className="px-4 py-3 text-muted">{formatoFecha.format(new Date(r.fecha))}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      r.estado === "proximo"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-black/5 text-muted"
                    }`}
                  >
                    {r.estado === "proximo" ? "Próximo" : "Realizado"}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted">
                  {r.tomaInscripciones ? (
                    <>
                      {r.aprobadas}
                      {r.cuposMax != null ? `/${r.cuposMax}` : ""} aprobadas
                      {r.pendientes > 0 && (
                        <span className="ml-1 text-amber-700">· {r.pendientes} pend.</span>
                      )}
                    </>
                  ) : (
                    <span className="text-faint">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/rides/${r.id}`} className="btn btn-secondary btn-sm">
                      Editar
                    </Link>
                    {r.tomaInscripciones && (
                      <Link href={`/admin/rides/${r.id}/inscripciones`} className="btn btn-secondary btn-sm">
                        Inscripciones
                      </Link>
                    )}
                    <button type="button" onClick={() => setAEliminar(r)} className="btn btn-danger btn-sm">
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {aEliminar && (
        <ModalConfirmacion
          titulo="Eliminar ride"
          mensaje={`¿Seguro que querés eliminar "${aEliminar.titulo}"? Se borran también sus inscripciones. Esta acción no se puede deshacer.`}
          textoConfirmar="Eliminar"
          enviando={enviando}
          onConfirmar={eliminar}
          onCancelar={() => setAEliminar(null)}
        />
      )}
    </>
  );
}
