import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";

/* ============================================================
   Layout building blocks (presentacionales, reutilizables)
   ============================================================ */

export function Section({
  id,
  eyebrow,
  title,
  description,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <div className="mb-10 max-w-2xl">
          <span className="eyebrow">{eyebrow}</span>
          <h2 className="section-title mt-4">{title}</h2>
          {description && <p className="mt-4 text-lg text-muted">{description}</p>}
        </div>
      </Reveal>
      {children}
    </section>
  );
}

export function Chip({
  icon,
  text,
  highlight = false,
}: {
  icon: ReactNode;
  text: ReactNode;
  highlight?: boolean;
}) {
  return (
    <span
      className={`glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm ${
        highlight ? "text-accent-ink" : "text-muted"
      }`}
    >
      <span className={highlight ? "text-accent" : "text-faint"}>{icon}</span>
      {text}
    </span>
  );
}

export function InfoCard({
  icon,
  label,
  sub,
  children,
}: {
  icon: ReactNode;
  label: string;
  sub?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="card h-full">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent ring-1 ring-accent/15">
        {icon}
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-faint">{label}</p>
      <p className="mt-1 text-lg font-semibold text-fg">{children}</p>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
  );
}

export function RouteStep({
  badge,
  title,
  sub,
  tone = "stop",
  last = false,
}: {
  badge: string;
  title: string;
  sub: string;
  tone?: "start" | "stop" | "end";
  last?: boolean;
}) {
  const badgeClass =
    tone === "start"
      ? "bg-emerald-500 text-white"
      : tone === "end"
        ? "bg-gradient-to-br from-accent to-accent-2 text-white"
        : "bg-black/5 text-fg ring-1 ring-line";

  return (
    <li className="relative flex flex-1 items-start gap-3 pb-6 sm:flex-col sm:pb-0">
      <div className="flex items-center sm:w-full">
        <span
          className={`z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold shadow-md ${badgeClass}`}
        >
          {badge}
        </span>
        {!last && (
          <span
            className="ml-2 hidden h-px flex-1 bg-gradient-to-r from-accent/60 to-line sm:block"
            aria-hidden
          />
        )}
      </div>
      <div className="sm:mt-3">
        <p className="text-[15px] font-semibold leading-tight text-fg">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{sub}</p>
      </div>
      {!last && (
        <span
          className="absolute left-[17px] top-9 h-full w-px bg-gradient-to-b from-accent/50 to-line sm:hidden"
          aria-hidden
        />
      )}
    </li>
  );
}

/* ============================================================
   Inline icons (stroke = currentColor)
   ============================================================ */
function svg(children: ReactNode) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export const IconCalendar = () =>
  svg(
    <>
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M3 9h18M8 2.5v4M16 2.5v4" />
    </>
  );

export const IconClock = () =>
  svg(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </>
  );

export const IconPin = () =>
  svg(
    <>
      <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  );

export const IconFlag = () =>
  svg(
    <>
      <path d="M5 21V4M5 4h11l-1.5 3.5L16 11H5" />
    </>
  );

export const IconUsers = () =>
  svg(
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.2a3 3 0 0 1 0 5.6M21 20a5.2 5.2 0 0 0-3.5-4.9" />
    </>
  );

export const IconArrowRight = () =>
  svg(
    <>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </>
  );

export const IconRoute = () =>
  svg(
    <>
      <circle cx="6" cy="19" r="2.5" />
      <circle cx="18" cy="5" r="2.5" />
      <path d="M8.5 19H14a3.5 3.5 0 0 0 0-7H10a3.5 3.5 0 0 1 0-7h5.5" />
    </>
  );

export const IconGauge = () =>
  svg(
    <>
      <path d="M12 14 15 9" />
      <path d="M4 18a8 8 0 1 1 16 0" />
      <circle cx="12" cy="14" r="1.2" fill="currentColor" stroke="none" />
    </>
  );

export const IconMountain = () =>
  svg(
    <>
      <path d="m3 20 6.5-11 4 6 2-3L21 20H3Z" />
    </>
  );

export const IconChevronDown = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m6 9 6 6 6-6" />
  </svg>
);
