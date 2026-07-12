"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ModalConfirmacion from "@/components/admin/ModalConfirmacion";
import { Pill } from "@/components/admin/ui";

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

function inscripcionesTexto(r: RideResumen): string {
  if (!r.tomaInscripciones) return "Sin inscripciones";
  const base = `${r.aprobadas}${r.cuposMax != null ? `/${r.cuposMax}` : ""} aprobadas`;
  return r.pendientes > 0 ? `${base} · ${r.pendientes} pend.` : base;
}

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

  const estadoPill = (r: RideResumen) => (
    <Pill tone={r.estado === "proximo" ? "ok" : "neutral"}>
      {r.estado === "proximo" ? "Próximo" : "Realizado"}
    </Pill>
  );

  const acciones = (r: RideResumen): ReactNode => (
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
  );

  if (rides.length === 0) {
    return <p className="text-muted">Todavía no hay rides. Creá el primero.</p>;
  }

  return (
    <>
      {/* Desktop: tabla */}
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-surface md:block">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line bg-black/[0.02] text-left text-xs uppercase tracking-wide text-faint">
            <tr>
              <th className="px-4 py-3 font-medium">Ride</th>
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Inscripciones</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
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
                <td className="px-4 py-3">{estadoPill(r)}</td>
                <td className="px-4 py-3 text-muted">
                  {r.tomaInscripciones ? inscripcionesTexto(r) : <span className="text-faint">—</span>}
                </td>
                <td className="px-4 py-3">{acciones(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Móvil: tarjetas */}
      <ul className="space-y-3 md:hidden">
        {rides.map((r) => (
          <li key={r.id} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-fg">{r.titulo}</p>
                {!r.publicado && <span className="text-xs text-faint">Borrador (oculto)</span>}
                <p className="mono-label mt-1">{formatoFecha.format(new Date(r.fecha))}</p>
              </div>
              {estadoPill(r)}
            </div>
            {r.tomaInscripciones && <p className="mt-2 text-sm text-muted">{inscripcionesTexto(r)}</p>}
            <div className="mt-3">{acciones(r)}</div>
          </li>
        ))}
      </ul>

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
