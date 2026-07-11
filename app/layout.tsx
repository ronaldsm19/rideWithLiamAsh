import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { obtenerSiteConfig } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const config = await obtenerSiteConfig();
  return {
    title: {
      default: `${config.marca} · Rodadas en moto`,
      template: `%s · ${config.marca}`,
    },
    description:
      config.heroSubtitulo ||
      "Rodadas en moto: próximas salidas, rides realizados y comunidad.",
    // Si hay logo subido, se usa como favicon; si no, cae al app/icon.svg por defecto.
    ...(config.logoUrl ? { icons: { icon: config.logoUrl } } : {}),
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
