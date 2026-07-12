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
        <div className="card-dark p-8 text-center sm:p-16">
          {/* Glow rojo */}
          <div
            className="pointer-events-none absolute -top-24 left-1/3 h-96 w-96 rounded-full"
            aria-hidden
            style={{ background: "radial-gradient(circle, rgba(225,29,42,0.4), transparent 68%)", filter: "blur(30px)" }}
          />
          <div className="relative mx-auto max-w-2xl">
            <span className="eyebrow justify-center !text-accent-soft">La comunidad</span>
            <h2 className="display mt-4 text-[clamp(2rem,5vw,3.25rem)] text-white">Rodá con nosotros</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-white/75">{texto}</p>
            {whatsappLink && (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-4 text-base font-bold text-white shadow-[0_14px_36px_-12px_rgba(37,211,102,0.6)] transition-transform hover:-translate-y-0.5"
                style={{ background: "#25D366" }}
              >
                <IconWhatsapp />
                Unirme al WhatsApp
              </a>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
