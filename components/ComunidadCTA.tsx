import Reveal from "@/components/Reveal";
import { construirLinkWhatsapp } from "@/lib/site";

function IconWhatsapp() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.5 14.4c-.3-.15-1.75-.86-2-.96-.27-.1-.47-.15-.66.15-.2.3-.76.96-.93 1.16-.17.2-.34.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.6.13-.14.3-.34.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.66-1.6-.9-2.18-.24-.57-.48-.5-.66-.5h-.56c-.2 0-.5.07-.77.36-.26.3-1 1-1 2.42s1.03 2.8 1.17 3c.15.2 2.03 3.1 4.92 4.35.69.3 1.22.47 1.64.6.69.22 1.32.2 1.81.12.55-.08 1.7-.7 1.94-1.36.24-.67.24-1.24.17-1.36-.07-.12-.27-.2-.56-.34ZM12 2a10 10 0 0 0-8.6 15.06L2 22l5.05-1.32A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3 .78.8-2.92-.2-.3A8.2 8.2 0 1 1 12 20.2Z" />
    </svg>
  );
}

export default function ComunidadCTA({
  texto,
  whatsappNumero,
  whatsappMensaje,
}: {
  texto: string;
  whatsappNumero?: string | null;
  whatsappMensaje?: string | null;
}) {
  const whatsappLink = construirLinkWhatsapp(whatsappNumero, whatsappMensaje);

  return (
    <section id="comunidad" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-accent/10 via-surface to-accent-2/10 p-8 text-center sm:p-14">
          <div className="aurora" aria-hidden />
          <div className="relative mx-auto max-w-2xl">
            <span className="eyebrow justify-center">Comunidad</span>
            <h2 className="section-title mt-4">Rodá con nosotros</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted">{texto}</p>
            {whatsappLink && (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary mt-8"
              >
                <IconWhatsapp />
                Escribinos por WhatsApp
              </a>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
