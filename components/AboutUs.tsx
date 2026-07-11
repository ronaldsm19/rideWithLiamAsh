import Reveal from "@/components/Reveal";
import Carousel from "@/components/Carousel";

export default function AboutUs({
  titulo,
  texto,
  fotos,
}: {
  titulo: string;
  texto: string;
  fotos: string[];
}) {
  const parrafos = texto.split("\n").filter((p) => p.trim().length > 0);

  return (
    <section id="nosotros" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div>
            <span className="eyebrow">Sobre nosotros</span>
            <h2 className="section-title mt-4">{titulo}</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
              {parrafos.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </Reveal>

        {fotos.length > 0 && (
          <Reveal delay={120}>
            <div className="mx-auto w-full max-w-sm lg:max-w-md">
              <Carousel fotos={fotos} alt={titulo} />
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
