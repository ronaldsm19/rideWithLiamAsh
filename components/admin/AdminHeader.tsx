import Link from "next/link";
import BotonCerrarSesion from "@/components/admin/BotonCerrarSesion";

export default function AdminHeader({
  titulo,
  subtitulo,
  back,
}: {
  titulo: string;
  subtitulo?: string;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        {back && (
          <Link href={back.href} className="mb-1 inline-block text-sm text-muted transition-colors hover:text-fg">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-fg">{titulo}</h1>
        {subtitulo && <p className="text-muted">{subtitulo}</p>}
      </div>
      <BotonCerrarSesion />
    </header>
  );
}
