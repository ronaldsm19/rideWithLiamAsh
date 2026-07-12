import Link from "next/link";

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
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg">
          ← {back.label}
        </Link>
      )}
      <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">{titulo}</h1>
      {subtitulo && <p className="mt-1 text-muted">{subtitulo}</p>}
    </header>
  );
}
