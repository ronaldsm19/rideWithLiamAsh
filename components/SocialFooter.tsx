import type { ReactNode } from "react";
import Logo from "@/components/Logo";

function IconInstagram() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function IconFacebook() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M14 9h3V6h-3c-2 0-3.5 1.5-3.5 3.5V11H8v3h2.5v7h3v-7H16l.5-3H13.5V9.8c0-.5.3-.8.8-.8Z" />
    </svg>
  );
}
function IconTiktok() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16 3c.3 2.1 1.6 3.6 3.7 3.9v2.6c-1.3.1-2.5-.3-3.7-1v5.9c0 3.3-2.5 5.6-5.6 5.6A5.4 5.4 0 0 1 5 14.7c0-3 2.4-5.3 5.6-5.1v2.7c-.4-.1-.8-.2-1.2-.2-1.4 0-2.5 1.1-2.5 2.6 0 1.5 1.1 2.6 2.6 2.6 1.5 0 2.6-1.1 2.6-2.9V3H16Z" />
    </svg>
  );
}
function IconYoutube() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M22 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.5A2.5 2.5 0 0 0 2.4 7.3C2 8.8 2 12 2 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.8 1.8C5.7 19 12 19 12 19s6.3 0 7.8-.5a2.5 2.5 0 0 0 1.8-1.8C22 15.2 22 12 22 12Zm-12 3V9l5 3-5 3Z" />
    </svg>
  );
}
function IconWikiloc() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 20 9 5l3 9 2.5-5L20 20" />
      <circle cx="9" cy="5" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent/40 hover:bg-accent/5 hover:text-accent-ink"
    >
      {children}
    </a>
  );
}

export default function SocialFooter({
  marca,
  logoUrl,
  instagramUrl,
  facebookUrl,
  tiktokUrl,
  youtubeUrl,
  wikilocUrl,
}: {
  marca: string;
  logoUrl?: string | null;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  tiktokUrl?: string | null;
  youtubeUrl?: string | null;
  wikilocUrl?: string | null;
}) {
  const anio = new Intl.DateTimeFormat("es-CR", { year: "numeric", timeZone: "America/Costa_Rica" }).format(
    new Date()
  );

  return (
    <footer className="mt-10 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 py-12 text-center sm:px-8">
        <p className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <Logo className="h-6 w-auto text-fg" src={logoUrl} />
          {marca}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {instagramUrl && (
            <SocialLink href={instagramUrl} label="Instagram">
              <IconInstagram />
            </SocialLink>
          )}
          {facebookUrl && (
            <SocialLink href={facebookUrl} label="Facebook">
              <IconFacebook />
            </SocialLink>
          )}
          {tiktokUrl && (
            <SocialLink href={tiktokUrl} label="TikTok">
              <IconTiktok />
            </SocialLink>
          )}
          {youtubeUrl && (
            <SocialLink href={youtubeUrl} label="YouTube">
              <IconYoutube />
            </SocialLink>
          )}
          {wikilocUrl && (
            <SocialLink href={wikilocUrl} label="Wikiloc">
              <IconWikiloc />
            </SocialLink>
          )}
        </div>

        <p className="text-sm text-faint">
          © {anio} {marca}. Nos vemos en la carretera.
        </p>
      </div>
    </footer>
  );
}
