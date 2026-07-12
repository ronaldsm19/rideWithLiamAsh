"use client";

import { useState } from "react";
import { MOTIVOS_RECHAZO_PREDEFINIDOS } from "@/lib/validation";

type ModalRechazoProps = {
  nombreSolicitante: string;
  enviando: boolean;
  onConfirmar: (motivo: string) => void;
  onCancelar: () => void;
};

export default function ModalRechazo({
  nombreSolicitante,
  enviando,
  onConfirmar,
  onCancelar,
}: ModalRechazoProps) {
  const [motivo, setMotivo] = useState("");

  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="modal-card max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-line bg-surface p-6 shadow-2xl sm:max-w-md sm:rounded-2xl">
        <div className="mx-auto -mt-2 mb-4 h-1.5 w-10 rounded-full bg-black/15 sm:hidden" aria-hidden />
        <h2 className="text-lg font-semibold text-fg">Rechazar solicitud</h2>
        <p className="mt-1 text-sm text-muted">
          Solicitante: <span className="font-medium text-fg">{nombreSolicitante}</span>
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {MOTIVOS_RECHAZO_PREDEFINIDOS.map((predefinido) => (
            <button
              key={predefinido}
              type="button"
              onClick={() => setMotivo(predefinido)}
              className="rounded-full border border-line bg-black/[0.03] px-3 py-1 text-xs font-medium text-muted transition-colors hover:border-black/20 hover:text-fg"
            >
              {predefinido}
            </button>
          ))}
        </div>

        <label className="mt-4 block">
          <span className="mb-2 block text-sm font-medium text-muted">
            Motivo del rechazo
          </span>
          <textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            rows={4}
            className="field resize-none"
            placeholder="Explicá el motivo del rechazo…"
          />
        </label>

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onCancelar} disabled={enviando} className="btn-secondary">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirmar(motivo)}
            disabled={enviando || motivo.trim().length === 0}
            className="btn-danger"
          >
            {enviando ? "Rechazando…" : "Confirmar rechazo"}
          </button>
        </div>
      </div>
    </div>
  );
}
