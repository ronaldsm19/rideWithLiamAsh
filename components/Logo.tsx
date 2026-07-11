/**
 * Logo de la marca. Si se pasa `src` (imagen subida desde el admin) se muestra esa imagen;
 * si no, cae al SVG por defecto: dos "visores" angulares enfrentados (cascos de moto).
 * El SVG usa stroke = currentColor, así hereda el color del texto donde se coloque.
 */
export default function Logo({ className, src }: { className?: string; src?: string | null }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={className} style={{ objectFit: "contain" }} />;
  }

  return (
    <svg
      viewBox="0 0 256 100"
      fill="none"
      stroke="currentColor"
      strokeWidth={8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {/* Visor derecho */}
      <path d="M130 44 L238 32 L214 64 L129 68 Z" />
      <path d="M150 58 L158 51 L212 43" />
      {/* Visor izquierdo (espejo) */}
      <path d="M126 44 L18 32 L42 64 L127 68 Z" />
      <path d="M106 58 L98 51 L44 43" />
    </svg>
  );
}
