"use client";

type ModalConfirmacionProps = {
  titulo: string;
  mensaje: string;
  enviando: boolean;
  textoConfirmar?: string;
  onConfirmar: () => void;
  onCancelar: () => void;
};

export default function ModalConfirmacion({
  titulo,
  mensaje,
  enviando,
  textoConfirmar = "Confirmar",
  onConfirmar,
  onCancelar,
}: ModalConfirmacionProps) {
  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="modal-card max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-line bg-surface p-6 shadow-2xl sm:max-w-md sm:rounded-2xl">
        <div className="mx-auto -mt-2 mb-4 h-1.5 w-10 rounded-full bg-black/15 sm:hidden" aria-hidden />
        <h2 className="text-lg font-semibold text-fg">{titulo}</h2>
        <p className="mt-2 text-sm text-muted">{mensaje}</p>

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onCancelar} disabled={enviando} className="btn-secondary">
            Cancelar
          </button>
          <button type="button" onClick={onConfirmar} disabled={enviando} className="btn-primary">
            {enviando ? "Procesando…" : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
