"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";

export type NavLink = { href: string; label: string };

export default function NavMenu({
  marca,
  logoUrl,
  links,
  ctaHref = "#comunidad",
  ctaLabel = "Sumate",
}: {
  marca: string;
  logoUrl?: string | null;
  links: NavLink[];
  ctaHref?: string;
  ctaLabel?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const pathname = usePathname();
  const esActivo = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50">
      <nav className="glass mx-auto flex h-[var(--nav-h)] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/admin/login"
          className="flex min-w-0 items-center gap-2.5 font-bold tracking-tight"
          title="Acceso organizador"
        >
          <Logo className="h-5 w-auto shrink-0 text-fg" src={logoUrl} />
          <span className="truncate">{marca}</span>
        </Link>

        {/* Links desktop */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                esActivo(link.href) ? "text-accent-ink" : "text-muted hover:bg-black/5 hover:text-fg"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link href={ctaHref} className="btn btn-primary btn-sm ml-2">
            {ctaLabel}
          </Link>
        </div>

        {/* Botón mobile */}
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-black/[0.02] text-fg md:hidden"
          aria-label="Abrir menú"
          aria-expanded={abierto}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </nav>

      {/* Drawer móvil full-height */}
      {abierto && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setAbierto(false)}
            className="modal-backdrop absolute inset-0 bg-ink/50 backdrop-blur-sm"
          />
          <div className="absolute right-0 top-0 flex h-full w-[82%] max-w-sm flex-col bg-surface p-6 shadow-[-20px_0_50px_rgba(0,0,0,0.2)]">
            <div className="mb-8 flex items-center justify-between">
              <span className="flex items-center gap-2.5 font-bold tracking-tight">
                <Logo className="h-5 w-auto text-fg" src={logoUrl} />
                <span className="truncate">{marca}</span>
              </span>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="grid h-10 w-10 place-items-center rounded-xl bg-bg-soft text-muted"
                aria-label="Cerrar menú"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M6 18 18 6" />
                </svg>
              </button>
            </div>

            <nav className="flex flex-col gap-1">
              {links.map((link) => {
                const activo = esActivo(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setAbierto(false)}
                    className={`flex items-center justify-between rounded-2xl px-4 py-4 text-xl font-bold transition-colors ${
                      activo ? "bg-accent/[0.08] text-accent-ink" : "text-fg hover:bg-black/[0.03]"
                    }`}
                  >
                    {link.label}
                    {activo && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
                  </Link>
                );
              })}
            </nav>

            <Link
              href={ctaHref}
              onClick={() => setAbierto(false)}
              className="btn btn-primary mt-auto w-full"
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
