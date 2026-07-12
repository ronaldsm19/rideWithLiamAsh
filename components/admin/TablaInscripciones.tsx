"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { EstadoPago } from "@prisma/client";
import { montoRestante, formatearColones, montoSugeridoDeRespuestas } from "@/lib/pago";
import { EstadoBadge, PagoBadge, Avatar } from "@/components/admin/ui";
import ModalRechazo from "./ModalRechazo";
import ModalConfirmacion from "./ModalConfirmacion";
import ModalRegistrarPago, { type PagoPayload } from "./ModalRegistrarPago";
import ModalEditarInscrito, { type CampoInscripcion } from "./ModalEditarInscrito";

export type InscripcionFila = {
  id: string;
  nombreCompleto: string;
  correo: string;
  marcaMoto: string;
  modeloMoto: string;
  cilindrada: number;
  aniosExperiencia: number;
  licenciaVigente: boolean;
  equipoCasco: boolean;
  equipoGuantes: boolean;
  equipoChaqueta: boolean;
  estado: "pendiente" | "aprobada" | "rechazada";
  motivoRechazo: string | null;
  estadoPago: EstadoPago;
  montoTotal: number | null;
  montoPagado: number;
  notasPago: string | null;
  respuestas?: unknown;
  createdAt: Date;
};

function esElegible(s: InscripcionFila) {
  return s.estado === "aprobada" && s.estadoPago !== "pagado";
}

function RespuestasCampos({ respuestas, campos }: { respuestas: unknown; campos: CampoInscripcion[] }) {
  if (!respuestas || typeof respuestas !== "object" || Array.isArray(respuestas)) return null;
  const r = respuestas as Record<string, unknown>;
  const items = campos.filter((c) => {
    const v = r[c.clave];
    return v !== undefined && v !== null && v !== "";
  });
  if (items.length === 0) return null;
  return (
    <div className="mt-1.5 space-y-0.5">
      {items.map((c) => {
        const v = r[c.clave];
        const texto = typeof v === "boolean" ? (v ? "Sí" : "No") : String(v);
        return (
          <p key={c.clave} className="text-xs text-faint">
            <span className="font-medium text-muted">{c.etiqueta}:</span> {texto}
          </p>
        );
      })}
    </div>
  );
}

export default function TablaInscripciones({
  solicitudes,
  campos,
  rideId,
  montoApartado,
  emailHabilitado,
}: {
  solicitudes: InscripcionFila[];
  campos: CampoInscripcion[];
  rideId: string;
  montoApartado: number | null;
  emailHabilitado: boolean;
}) {
  const router = useRouter();
  const [procesandoId, setProcesandoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enviandoBulk, setEnviandoBulk] = useState(false);
  const [recordatorio, setRecordatorio] = useState<{ enviados: number; total: number; emailHabilitado: boolean } | null>(null);

  const [modalRechazo, setModalRechazo] = useState<InscripcionFila | null>(null);
  const [modalSobrecupo, setModalSobrecupo] = useState<InscripcionFila | null>(null);
  const [modalPago, setModalPago] = useState<InscripcionFila | null>(null);
  const [modalEditar, setModalEditar] = useState<InscripcionFila | null>(null);
  const [errorEditar, setErrorEditar] = useState<string | null>(null);
  const [seleccion, setSeleccion] = useState<Set<string>>(new Set());

  const elegibles = solicitudes.filter(esElegible);

  async function patch(id: string, body: unknown) {
    return fetch(`/api/solicitudes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  async function aprobar(solicitud: InscripcionFila, confirmarSobrecupo = false) {
    setError(null);
    setProcesandoId(solicitud.id);
    const res = await patch(solicitud.id, { accion: "aprobar", confirmarSobrecupo });
    if (res.status === 409) {
      setProcesandoId(null);
      setModalSobrecupo(solicitud);
      return;
    }
    setProcesandoId(null);
    if (!res.ok) {
      setError("No se pudo aprobar la inscripción. Intentá de nuevo.");
      return;
    }
    setModalSobrecupo(null);
    router.refresh();
  }

  async function rechazar(motivo: string) {
    if (!modalRechazo) return;
    setError(null);
    setProcesandoId(modalRechazo.id);
    const res = await patch(modalRechazo.id, { accion: "rechazar", motivoRechazo: motivo });
    setProcesandoId(null);
    if (!res.ok) {
      setError("No se pudo rechazar la inscripción. Intentá de nuevo.");
      return;
    }
    setModalRechazo(null);
    router.refresh();
  }

  async function revertir(solicitud: InscripcionFila) {
    setError(null);
    setProcesandoId(solicitud.id);
    const res = await patch(solicitud.id, { accion: "revertir" });
    setProcesandoId(null);
    if (!res.ok) {
      setError("No se pudo revertir la inscripción. Intentá de nuevo.");
      return;
    }
    router.refresh();
  }

  async function guardarPago(payload: PagoPayload) {
    if (!modalPago) return;
    setProcesandoId(modalPago.id);
    const res = await patch(modalPago.id, { accion: "registrarPago", ...payload });
    setProcesandoId(null);
    if (!res.ok) {
      setError("No se pudo guardar el pago. Intentá de nuevo.");
      return;
    }
    setModalPago(null);
    router.refresh();
  }

  async function guardarEdicion(datos: Record<string, unknown>) {
    if (!modalEditar) return;
    setErrorEditar(null);
    setProcesandoId(modalEditar.id);
    const res = await patch(modalEditar.id, { accion: "editar", ...datos });
    setProcesandoId(null);
    if (res.status === 409) {
      const data = await res.json().catch(() => null);
      setErrorEditar(data?.message ?? "Ya existe otra inscripción activa con ese correo y esa moto.");
      return;
    }
    if (!res.ok) {
      setErrorEditar("No se pudo guardar. Revisá los datos e intentá de nuevo.");
      return;
    }
    setModalEditar(null);
    router.refresh();
  }

  async function recordarUno(solicitud: InscripcionFila) {
    setError(null);
    setProcesandoId(solicitud.id);
    const res = await patch(solicitud.id, { accion: "recordarPago" });
    setProcesandoId(null);
    if (!res.ok) {
      setError("No se pudo enviar el recordatorio. Intentá de nuevo.");
      return;
    }
    const data = await res.json().catch(() => null);
    const habil = Boolean(data?.emailHabilitado);
    setRecordatorio({ enviados: habil ? 1 : 0, total: 1, emailHabilitado: habil });
  }

  async function recordarSeleccionados() {
    const ids = elegibles.filter((s) => seleccion.has(s.id)).map((s) => s.id);
    if (ids.length === 0) return;
    setError(null);
    setEnviandoBulk(true);
    await Promise.allSettled(ids.map((id) => patch(id, { accion: "recordarPago" })));
    setEnviandoBulk(false);
    setRecordatorio({ enviados: emailHabilitado ? ids.length : 0, total: ids.length, emailHabilitado });
    setSeleccion(new Set());
  }

  async function recordarTodos() {
    setError(null);
    setEnviandoBulk(true);
    const res = await fetch(`/api/rides/${rideId}/recordatorios`, { method: "POST" });
    setEnviandoBulk(false);
    if (!res.ok) {
      setError("No se pudieron enviar los recordatorios. Intentá de nuevo.");
      return;
    }
    const data = await res.json().catch(() => null);
    setRecordatorio({
      enviados: data?.enviados ?? 0,
      total: data?.total ?? 0,
      emailHabilitado: Boolean(data?.emailHabilitado),
    });
    setSeleccion(new Set());
  }

  function toggle(id: string) {
    setSeleccion((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function toggleTodos() {
    setSeleccion((prev) => (prev.size === elegibles.length ? new Set() : new Set(elegibles.map((s) => s.id))));
  }

  if (solicitudes.length === 0) {
    return (
      <p className="rounded-2xl border border-line bg-black/[0.02] px-5 py-10 text-center text-muted">
        No hay inscripciones en esta categoría.
      </p>
    );
  }

  const seleccionados = elegibles.filter((s) => seleccion.has(s.id)).length;

  // Montos de pago (compartido entre tabla y tarjetas).
  const pagoMontos = (s: InscripcionFila): ReactNode => {
    const restante = montoRestante(s.montoTotal, s.montoPagado);
    return (
      <>
        <p className="text-faint">
          {s.montoTotal != null
            ? `${formatearColones(s.montoPagado)} / ${formatearColones(s.montoTotal)}`
            : s.montoPagado > 0
              ? `${formatearColones(s.montoPagado)} pagado`
              : "—"}
        </p>
        {restante > 0 && <p className="text-xs text-red-600">Faltan {formatearColones(restante)}</p>}
        {s.notasPago && <p className="mt-0.5 text-xs text-faint">{s.notasPago}</p>}
      </>
    );
  };

  // Botones de acción por inscripción (compartido entre tabla y tarjetas).
  const acciones = (s: InscripcionFila): ReactNode => (
    <div className="flex flex-wrap gap-2">
      {s.estado === "pendiente" && (
        <>
          <button type="button" onClick={() => aprobar(s)} disabled={procesandoId === s.id} className="btn-primary btn-sm">
            Aprobar
          </button>
          <button type="button" onClick={() => setModalRechazo(s)} disabled={procesandoId === s.id} className="btn-danger btn-sm">
            Rechazar
          </button>
        </>
      )}
      {(s.estado === "aprobada" || s.estado === "rechazada") && (
        <button type="button" onClick={() => revertir(s)} disabled={procesandoId === s.id} className="btn-secondary btn-sm">
          Revertir
        </button>
      )}
      <button type="button" onClick={() => { setErrorEditar(null); setModalEditar(s); }} disabled={procesandoId === s.id} className="btn-secondary btn-sm">
        Editar
      </button>
      {s.estado !== "rechazada" && (
        <button type="button" onClick={() => setModalPago(s)} disabled={procesandoId === s.id} className="btn-dark btn-sm">
          Registrar pago
        </button>
      )}
      {esElegible(s) && (
        <button type="button" onClick={() => recordarUno(s)} disabled={procesandoId === s.id} className="btn-secondary btn-sm">
          Recordar
        </button>
      )}
    </div>
  );

  return (
    <>
      {error && (
        <p className="mb-3 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {recordatorio && (
        <p
          className={`mb-3 rounded-xl border p-3 text-sm ${
            recordatorio.emailHabilitado
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-amber-300 bg-amber-50 text-amber-800"
          }`}
        >
          {recordatorio.emailHabilitado
            ? `Se enviaron ${recordatorio.enviados} de ${recordatorio.total} recordatorio(s) de pago.`
            : `El envío de correos está desactivado (EMAIL_ENABLED=false): no se envió ninguno de los ${recordatorio.total} recordatorio(s). Configurá SMTP en las variables de entorno para habilitarlo.`}
        </p>
      )}

      {/* Barra de acciones masivas */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={recordarTodos}
          disabled={enviandoBulk || elegibles.length === 0}
          className="btn-secondary btn-sm"
        >
          {enviandoBulk ? "Enviando…" : `Recordar a todos los que deben (${elegibles.length})`}
        </button>
        {elegibles.length > 0 && (
          <button type="button" onClick={toggleTodos} className="btn-secondary btn-sm">
            {seleccion.size === elegibles.length ? "Quitar selección" : `Seleccionar elegibles (${elegibles.length})`}
          </button>
        )}
        {seleccionados > 0 && (
          <button type="button" onClick={recordarSeleccionados} disabled={enviandoBulk} className="btn-primary btn-sm">
            Recordar a {seleccionados} seleccionado(s)
          </button>
        )}
      </div>

      {/* Desktop: tabla */}
      <div className="glass hidden overflow-x-auto rounded-2xl md:block">
        <table className="w-full min-w-[1000px] text-sm">
          <thead className="border-b border-line bg-black/[0.02] text-left text-xs uppercase tracking-wider text-faint">
            <tr>
              <th className="px-3 py-3.5 font-medium">
                <input
                  type="checkbox"
                  aria-label="Seleccionar todos los elegibles"
                  className="h-4 w-4 accent-accent"
                  checked={elegibles.length > 0 && seleccion.size === elegibles.length}
                  onChange={toggleTodos}
                  disabled={elegibles.length === 0}
                />
              </th>
              <th className="px-4 py-3.5 font-medium">Solicitante</th>
              <th className="px-4 py-3.5 font-medium">Moto</th>
              <th className="px-4 py-3.5 font-medium">Estado</th>
              <th className="px-4 py-3.5 font-medium">Pago</th>
              <th className="px-4 py-3.5 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-line)]">
            {solicitudes.map((s) => (
              <tr key={s.id} className="align-top transition-colors hover:bg-black/[0.02]">
                <td className="px-3 py-3">
                  {esElegible(s) && (
                    <input
                      type="checkbox"
                      aria-label={`Seleccionar ${s.nombreCompleto}`}
                      className="h-4 w-4 accent-accent"
                      checked={seleccion.has(s.id)}
                      onChange={() => toggle(s.id)}
                    />
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-fg">{s.nombreCompleto}</p>
                  <p className="text-faint">{s.correo}</p>
                  <RespuestasCampos respuestas={s.respuestas} campos={campos} />
                </td>
                <td className="px-4 py-3">
                  <p className="text-fg">
                    {s.marcaMoto} {s.modeloMoto}
                  </p>
                  <p className="text-faint">{s.cilindrada} cc</p>
                </td>
                <td className="px-4 py-3">
                  <EstadoBadge estado={s.estado} />
                  {s.estado === "rechazada" && s.motivoRechazo && (
                    <p className="mt-1 max-w-xs text-xs text-faint">{s.motivoRechazo}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <PagoBadge estadoPago={s.estadoPago} />
                  <div className="mt-1">{pagoMontos(s)}</div>
                </td>
                <td className="px-4 py-3">{acciones(s)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Móvil: tarjetas apiladas */}
      <ul className="space-y-3 md:hidden">
        {solicitudes.map((s) => (
          <li key={s.id} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-start gap-3">
              {esElegible(s) && (
                <input
                  type="checkbox"
                  aria-label={`Seleccionar ${s.nombreCompleto}`}
                  className="mt-1 h-4 w-4 accent-accent"
                  checked={seleccion.has(s.id)}
                  onChange={() => toggle(s.id)}
                />
              )}
              <Avatar nombre={s.nombreCompleto} />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-fg">{s.nombreCompleto}</p>
                <p className="text-xs text-faint">{s.correo}</p>
                <p className="mt-0.5 text-sm text-muted">
                  {s.marcaMoto} {s.modeloMoto} · {s.cilindrada} cc
                </p>
                <RespuestasCampos respuestas={s.respuestas} campos={campos} />
              </div>
              <div className="flex flex-col items-end gap-1">
                <EstadoBadge estado={s.estado} />
                <PagoBadge estadoPago={s.estadoPago} />
              </div>
            </div>
            <div className="mt-3 border-t border-line pt-3 text-sm">{pagoMontos(s)}</div>
            {s.estado === "rechazada" && s.motivoRechazo && (
              <p className="mt-1 text-xs text-faint">{s.motivoRechazo}</p>
            )}
            <div className="mt-3">{acciones(s)}</div>
          </li>
        ))}
      </ul>

      {modalRechazo && (
        <ModalRechazo
          nombreSolicitante={modalRechazo.nombreCompleto}
          enviando={procesandoId === modalRechazo.id}
          onConfirmar={rechazar}
          onCancelar={() => setModalRechazo(null)}
        />
      )}

      {modalSobrecupo && (
        <ModalConfirmacion
          titulo="Cupos excedidos"
          mensaje={`Ya se alcanzó el cupo máximo. ¿Querés aprobar a ${modalSobrecupo.nombreCompleto} de todas formas?`}
          textoConfirmar="Aprobar igual"
          enviando={procesandoId === modalSobrecupo.id}
          onConfirmar={() => aprobar(modalSobrecupo, true)}
          onCancelar={() => setModalSobrecupo(null)}
        />
      )}

      {modalPago && (
        <ModalRegistrarPago
          nombre={modalPago.nombreCompleto}
          inicial={{
            estadoPago: modalPago.estadoPago,
            montoTotal: modalPago.montoTotal,
            montoPagado: modalPago.montoPagado,
            notasPago: modalPago.notasPago,
          }}
          montoApartadoRide={montoApartado}
          montoSugerido={montoSugeridoDeRespuestas(modalPago.respuestas, campos)}
          enviando={procesandoId === modalPago.id}
          onGuardar={guardarPago}
          onCancelar={() => setModalPago(null)}
        />
      )}

      {modalEditar && (
        <ModalEditarInscrito
          inscrito={modalEditar}
          campos={campos}
          enviando={procesandoId === modalEditar.id}
          error={errorEditar}
          onGuardar={guardarEdicion}
          onCancelar={() => { setModalEditar(null); setErrorEditar(null); }}
        />
      )}
    </>
  );
}
