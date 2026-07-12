"use client";

import { useState } from "react";
import type { EstadoPago } from "@prisma/client";
import { ESTADOS_PAGO, ETIQUETAS_PAGO } from "@/lib/validation";
import { montoRestante, derivarEstadoPago, formatearColones } from "@/lib/pago";

export type PagoPayload = {
  estadoPago: EstadoPago;
  montoTotal?: number;
  montoPagado: number;
  notasPago?: string;
};

export default function ModalRegistrarPago({
  nombre,
  inicial,
  montoApartadoRide,
  montoSugerido,
  enviando,
  onGuardar,
  onCancelar,
}: {
  nombre: string;
  inicial: { estadoPago: EstadoPago; montoTotal: number | null; montoPagado: number; notasPago: string | null };
  montoApartadoRide: number | null;
  montoSugerido: number | null;
  enviando: boolean;
  onGuardar: (p: PagoPayload) => void;
  onCancelar: () => void;
}) {
  const [estadoPago, setEstadoPago] = useState<EstadoPago>(inicial.estadoPago);
  // Si ya venía con un estado distinto a "sin_pagar", respetamos la elección previa.
  const [estadoTocado, setEstadoTocado] = useState(inicial.estadoPago !== "sin_pagar");
  const [montoTotal, setMontoTotal] = useState(
    inicial.montoTotal != null ? String(inicial.montoTotal) : montoSugerido != null ? String(montoSugerido) : ""
  );
  const [montoPagado, setMontoPagado] = useState(inicial.montoPagado ? String(inicial.montoPagado) : "");
  const [notasPago, setNotasPago] = useState(inicial.notasPago ?? "");

  const totalNum = montoTotal.trim() === "" ? null : Math.max(0, Math.round(Number(montoTotal) || 0));
  const pagadoNum = montoPagado.trim() === "" ? 0 : Math.max(0, Math.round(Number(montoPagado) || 0));
  const restante = montoRestante(totalNum, pagadoNum);
  const sobrepago = totalNum != null && pagadoNum > totalNum;

  // El estado se auto-sugiere desde los montos hasta que el admin lo elija a mano.
  const estadoEfectivo = estadoTocado ? estadoPago : derivarEstadoPago(totalNum, pagadoNum);

  function elegirEstado(e: EstadoPago) {
    setEstadoTocado(true);
    setEstadoPago(e);
  }

  function marcarApartado() {
    setEstadoTocado(true);
    setEstadoPago("aparto");
    if (montoApartadoRide != null) setMontoPagado(String(montoApartadoRide));
  }

  function guardar() {
    if (sobrepago) return;
    onGuardar({
      estadoPago: estadoEfectivo,
      montoTotal: totalNum ?? undefined,
      montoPagado: pagadoNum,
      notasPago: notasPago.trim() || undefined,
    });
  }

  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="modal-card max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-line bg-surface p-6 shadow-2xl sm:max-w-md sm:rounded-2xl">
        <div className="mx-auto -mt-2 mb-4 h-1.5 w-10 rounded-full bg-black/15 sm:hidden" aria-hidden />
        <h2 className="text-lg font-semibold text-fg">Registrar pago</h2>
        <p className="mt-1 text-sm text-muted">
          Inscrito: <span className="font-medium text-fg">{nombre}</span>
        </p>

        <div className="mt-4 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-muted">Estado de pago</span>
            <select
              className="field"
              value={estadoEfectivo}
              onChange={(e) => elegirEstado(e.target.value as EstadoPago)}
            >
              {ESTADOS_PAGO.map((p) => (
                <option key={p} value={p}>
                  {ETIQUETAS_PAGO[p]}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-muted">Monto total (₡)</span>
              <input
                type="number"
                min={0}
                className="field"
                placeholder="0"
                value={montoTotal}
                onChange={(e) => setMontoTotal(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-muted">Pagado (₡)</span>
              <input
                type="number"
                min={0}
                className="field"
                placeholder="0"
                value={montoPagado}
                onChange={(e) => setMontoPagado(e.target.value)}
              />
            </label>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-line bg-black/[0.02] px-4 py-2.5 text-sm">
            <span className="text-muted">Restante</span>
            <span className={`font-semibold ${restante > 0 ? "text-red-600" : "text-emerald-600"}`}>
              {formatearColones(restante)}
            </span>
          </div>

          {sobrepago && (
            <p className="text-sm text-red-600">El monto pagado no puede superar el total.</p>
          )}

          {montoApartadoRide != null && (
            <button
              type="button"
              onClick={marcarApartado}
              className="rounded-full border border-line bg-black/[0.03] px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-black/20 hover:text-fg"
            >
              Marcar apartado ({formatearColones(montoApartadoRide)})
            </button>
          )}

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-muted">Notas (opcional)</span>
            <textarea
              className="field resize-none"
              rows={2}
              placeholder="Ej: pagó el depósito por SINPE el 12/10."
              value={notasPago}
              onChange={(e) => setNotasPago(e.target.value)}
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancelar} disabled={enviando} className="btn-secondary">
            Cancelar
          </button>
          <button type="button" onClick={guardar} disabled={enviando || sobrepago} className="btn-primary">
            {enviando ? "Guardando…" : "Guardar pago"}
          </button>
        </div>
      </div>
    </div>
  );
}
