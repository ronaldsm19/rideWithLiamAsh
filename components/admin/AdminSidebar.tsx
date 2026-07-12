"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";
import BotonCerrarSesion from "@/components/admin/BotonCerrarSesion";

const ITEMS = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/rides", label: "Rides" },
  { href: "/admin/site", label: "Sitio" },
];

const CLASE_LOGOUT =
  "w-full rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10 disabled:opacity-60";

export default function AdminSidebar({ marca, logoUrl }: { marca: string; logoUrl?: string | null }) {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);
  const activo = (h: string) => (h === "/admin" ? pathname === "/admin" : pathname.startsWith(h));

  // Cerrar el drawer al navegar.
  useEffect(() => {
    setAbierto(false);
  }, [pathname]);

  // Cerrar el drawer con Escape.
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbierto(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto]);

  const brand = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[0.65rem] bg-gradient-to-br from-accent to-accent-2 text-white">
        <Logo className="h-4 w-auto text-white" src={logoUrl} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold text-white">{marca}</span>
        <span className="mono-label !text-white/45">Admin</span>
      </span>
    </span>
  );

  const nav = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1">
      {ITEMS.map((it) => {
        const on = activo(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            onClick={onNavigate}
            aria-current={on ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
              on ? "bg-accent/15 text-[#ff8085]" : "text-white/70 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span aria-hidden className="text-[10px]">
              {on ? "◆" : "◇"}
            </span>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Rail desktop */}
      <aside className="hidden bg-ink p-4 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:gap-6">
        <Link href="/admin" className="px-1.5 pt-1.5">
          {brand}
        </Link>
        {nav()}
        <div className="mt-auto">
          <BotonCerrarSesion className={CLASE_LOGOUT} />
        </div>
      </aside>

      {/* Top-bar móvil */}
      <div className="sticky top-0 z-40 flex items-center justify-between bg-ink px-4 py-3 text-white lg:hidden">
        <Link href="/admin">{brand}</Link>
        <button
          type="button"
          onClick={() => setAbierto(true)}
          aria-label="Abrir menú"
          aria-expanded={abierto}
          className="grid h-10 w-10 place-items-center rounded-xl bg-white/10"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

      {/* Drawer móvil */}
      {abierto && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setAbierto(false)}
            className="modal-backdrop absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div className="absolute left-0 top-0 flex h-full w-72 max-w-[82%] flex-col gap-6 bg-ink p-4 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <span>{brand}</span>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                aria-label="Cerrar menú"
                className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white/80"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M6 18 18 6" />
                </svg>
              </button>
            </div>
            {nav(() => setAbierto(false))}
            <div className="mt-auto">
              <BotonCerrarSesion className={CLASE_LOGOUT} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
