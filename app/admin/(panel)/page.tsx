import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Avatar, EstadoBadge } from "@/components/admin/ui";

export const metadata: Metadata = {
  title: "Panel de administración",
};

export const dynamic = "force-dynamic";

const fechaHoyFmt = new Intl.DateTimeFormat("es-CR", {
  timeZone: "America/Costa_Rica",
  weekday: "long",
  day: "numeric",
  month: "long",
});
const fechaCortaFmt = new Intl.DateTimeFormat("es-CR", {
  timeZone: "America/Costa_Rica",
  day: "2-digit",
  month: "short",
});

export default async function AdminHub() {
  const [totalRides, proximos, pendientes, proximoRide, todosRides] = await Promise.all([
    prisma.ride.count(),
    prisma.ride.count({ where: { estado: "proximo" } }),
    prisma.solicitud.count({ where: { estado: "pendiente" } }),
    prisma.ride.findFirst({
      where: { estado: "proximo", tomaInscripciones: true },
      orderBy: { fecha: "asc" },
    }),
    prisma.ride.findMany({ select: { id: true, titulo: true } }),
  ]);

  const tituloPorRide = new Map(todosRides.map((r) => [r.id, r.titulo]));

  // Inscripciones recientes SOLO de rides que existen: excluye docs huérfanos legacy
  // (schema viejo, sin rideId/campos actuales) que romperían la lectura de Prisma.
  const recientes = await prisma.solicitud.findMany({
    where: { rideId: { in: todosRides.map((r) => r.id) } },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  const aprobadasProximo = proximoRide
    ? await prisma.solicitud.count({ where: { rideId: proximoRide.id, estado: "aprobada" } })
    : 0;

  const cuposMax = proximoRide?.cuposMax ?? 0;
  const pctCupos = cuposMax > 0 ? Math.min(100, Math.round((aprobadasProximo / cuposMax) * 100)) : 0;
  // eslint-disable-next-line react-hooks/purity -- server component: la hora actual es intencional
  const ahoraMs = Date.now();
  const diasFaltan = proximoRide
    ? Math.max(0, Math.ceil((proximoRide.fecha.getTime() - ahoraMs) / 86_400_000))
    : 0;

  const stats = [
    { etiqueta: "Rides", valor: totalRides, rojo: false },
    { etiqueta: "Próximos", valor: proximos, rojo: false },
    { etiqueta: "Pendientes", valor: pendientes, rojo: pendientes > 0 },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-label">{fechaHoyFmt.format(new Date(ahoraMs))}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">Panel de administración</h1>
        </div>
        <Link href="/admin/rides/nuevo" className="btn btn-primary btn-sm">
          + Nuevo ride
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.etiqueta} className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <p className={`text-3xl font-extrabold tracking-tight ${s.rojo ? "text-accent" : "text-fg"}`}>{s.valor}</p>
            <p className="mono-label mt-1.5">{s.etiqueta}</p>
          </div>
        ))}
      </div>

      {/* Próximo ride + recientes */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        {/* Últimas inscripciones */}
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-fg">Últimas inscripciones</h2>
            {proximoRide && (
              <Link href={`/admin/rides/${proximoRide.id}/inscripciones`} className="text-sm font-semibold text-accent-ink">
                Ver todas →
              </Link>
            )}
          </div>
          {recientes.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Todavía no hay inscripciones.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recientes.map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-2.5">
                  <Avatar nombre={s.nombreCompleto} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-fg">{s.nombreCompleto}</p>
                    <p className="truncate text-xs text-faint">
                      {tituloPorRide.get(s.rideId) ?? "Ride eliminado"} · {s.marcaMoto} {s.modeloMoto}
                    </p>
                  </div>
                  <EstadoBadge estado={s.estado} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Próximo ride */}
        {proximoRide ? (
          <div className="card-dark p-5">
            <div
              className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full"
              aria-hidden
              style={{ background: "radial-gradient(circle, rgba(225,29,42,0.5), transparent 70%)" }}
            />
            <div className="relative">
              <p className="mono-label !text-accent-soft">Próximo ride</p>
              <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white">{proximoRide.titulo}</h2>
              <p className="mt-1 text-sm text-white/60">
                {fechaCortaFmt.format(proximoRide.fecha)} · faltan {diasFaltan} {diasFaltan === 1 ? "día" : "días"}
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-soft" style={{ width: `${pctCupos}%` }} />
              </div>
              <p className="mono-label mt-2 !text-white/70">
                {aprobadasProximo}
                {cuposMax > 0 ? ` / ${cuposMax}` : ""} cupos
              </p>
              <Link
                href={`/admin/rides/${proximoRide.id}/inscripciones`}
                className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-white px-4 py-2.5 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5"
              >
                Gestionar inscripciones
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-black/15 bg-black/[0.015] p-6 text-center">
            <p className="text-sm text-muted">No hay próximos rides con inscripciones.</p>
            <Link href="/admin/rides/nuevo" className="btn btn-primary btn-sm mt-3">
              Crear un ride
            </Link>
          </div>
        )}
      </div>

      {/* Accesos */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Link href="/admin/rides" className="card group">
          <h2 className="text-lg font-bold text-fg">Rides</h2>
          <p className="mt-1 text-sm text-muted">
            Creá y editá los rides próximos y realizados, sus fotos, videos y las inscripciones.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink">
            Gestionar rides →
          </span>
        </Link>

        <Link href="/admin/site" className="card group">
          <h2 className="text-lg font-bold text-fg">Configuración del sitio</h2>
          <p className="mt-1 text-sm text-muted">
            Editá la marca, el logo, el texto y las fotos de &ldquo;Sobre nosotros&rdquo;, el WhatsApp y las redes.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink">
            Editar sitio →
          </span>
        </Link>
      </div>
    </main>
  );
}
