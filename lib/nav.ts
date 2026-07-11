import type { NavLink } from "@/components/NavMenu";

/** Links del menú principal, compartidos por el home y las páginas dedicadas. */
export const LINKS_NAV: NavLink[] = [
  { href: "/nosotros", label: "Nosotros" },
  { href: "/proximos", label: "Próximos rides" },
  { href: "/realizados", label: "Rides realizados" },
  { href: "/comunidad", label: "Comunidad" },
];
