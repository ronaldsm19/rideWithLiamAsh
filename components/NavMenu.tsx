"use client";

import { useState } from "react";
import Link from "next/link";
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

  return (
    <header className="sticky top-0 z-50">
      <nav className="glass mx-auto flex h-[var(--nav-h)] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/admin/login"
          className="flex min-w-0 items-center gap-2.5 font-semibold tracking-tight"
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
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-black/5 hover:text-fg"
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
          onClick={() => setAbierto((v) => !v)}
          className="grid h-9 w-9 place-items-center rounded-lg border border-line text-fg md:hidden"
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={abierto}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            {abierto ? <path d="M6 6l12 12M6 18 18 6" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {/* Menú mobile desplegable */}
      {abierto && (
        <div className="glass mx-auto mt-1 max-w-6xl overflow-hidden rounded-2xl px-3 py-2 md:hidden">
          <div className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setAbierto(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-black/5 hover:text-fg"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={ctaHref}
              onClick={() => setAbierto(false)}
              className="btn btn-primary btn-sm mt-2"
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
