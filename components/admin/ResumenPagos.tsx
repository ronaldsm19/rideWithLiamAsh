import { formatearColones } from "@/lib/pago";

type ResumenPagosProps = {
  aCobrar: number;
  cobrado: number;
  pendiente: number;
};

/** Tarjetas de dinero (₡) del ride: por cobrar / cobrado / pendiente. Sobre inscripciones no rechazadas. */
export default function ResumenPagos({ aCobrar, cobrado, pendiente }: ResumenPagosProps) {
  const tarjetas = [
    { etiqueta: "Por cobrar (total)", valor: formatearColones(aCobrar), tono: "text-fg" },
    { etiqueta: "Cobrado", valor: formatearColones(cobrado), tono: "text-emerald-600" },
    {
      etiqueta: "Pendiente",
      valor: formatearColones(pendiente),
      tono: pendiente > 0 ? "text-red-600" : "text-fg",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {tarjetas.map((t) => (
        <div
          key={t.etiqueta}
          className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
        >
          <p className={`text-2xl font-semibold tracking-tight ${t.tono}`}>{t.valor}</p>
          <p className="mt-1 text-sm text-muted">{t.etiqueta}</p>
        </div>
      ))}
    </div>
  );
}
