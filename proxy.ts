import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verificarTokenSesion } from "@/lib/session";

function esApiAdminProtegida(pathname: string) {
  return (
    // El POST público a /api/solicitudes queda abierto; solo se protege /api/solicitudes/{id}.
    /^\/api\/solicitudes\/[^/]+$/.test(pathname) ||
    /^\/api\/rides(?:\/[^/]+)*$/.test(pathname) ||
    /^\/api\/site-config(\/[^/]+)?$/.test(pathname) ||
    /^\/api\/upload$/.test(pathname)
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const esLogin = pathname === "/admin/login";
  const esPaginaAdmin = pathname.startsWith("/admin") && !esLogin;
  const esApiProtegida = esApiAdminProtegida(pathname);

  if (!esPaginaAdmin && !esApiProtegida) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const sesionValida = token ? await verificarTokenSesion(token) : false;

  if (sesionValida) {
    return NextResponse.next();
  }

  if (esApiProtegida) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const loginUrl = new URL("/admin/login", request.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/solicitudes/:path*",
    "/api/rides/:path*",
    "/api/site-config/:path*",
    "/api/upload",
  ],
};
