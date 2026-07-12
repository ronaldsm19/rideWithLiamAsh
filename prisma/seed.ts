import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Reset SOLO del contenido de ejemplo. No borra solicitudes reales ni otras
  // colecciones. Al borrar rides, Prisma cascada-borra las solicitudes vinculadas a ellos.
  await prisma.ride.deleteMany({});
  await prisma.siteConfig.deleteMany({});

  // --- Configuración del sitio (contenido editable desde el admin) ---
  await prisma.siteConfig.create({
    data: {
      marca: "Ride with Liam and Ash",
      heroTitulo: "Dos ruedas, un mismo camino",
      heroSubtitulo:
        "Somos Liam y Ash. Recorremos Costa Rica en moto y compartimos cada ruta con la comunidad.",
      heroFoto: "https://picsum.photos/seed/rwla-hero/1600/900",

      aboutTitulo: "Sobre nosotros",
      aboutTexto:
        "Somos una pareja motera apasionada por la carretera y los paisajes de Costa Rica. Lo que empezó como escapadas de fin de semana se convirtió en una forma de vida: rutas por montañas, cafetales y costa, siempre a un ritmo relajado y disfrutando el camino.\n\nEn este espacio compartimos las rodadas que hacemos, invitamos a quienes quieran sumarse a las próximas, y guardamos la memoria de cada viaje en fotos y videos. Bienvenido a la comunidad.",
      aboutFotos: [
        "https://picsum.photos/seed/rwla-about1/900/1200",
        "https://picsum.photos/seed/rwla-about2/900/1200",
        "https://picsum.photos/seed/rwla-about3/900/1200",
      ],

      comunidadTexto:
        "¿Querés rodar con nosotros o apoyar el proyecto como marca o patrocinador? Escribinos por WhatsApp y sumate a la comunidad.",
      whatsappNumero: "50688887777",
      whatsappMensaje: "¡Hola Liam y Ash! Quiero sumarme a la comunidad de rodadas.",

      instagramUrl: "https://instagram.com/",
      facebookUrl: "https://facebook.com/",
      tiktokUrl: "https://tiktok.com/",
      youtubeUrl: "https://youtube.com/",
      wikilocUrl: "https://www.wikiloc.com/wikiloc/user.do?name=garimancr",
    },
  });

  // --- Ride próximo 1: Valle de Orosi (con ruta e inscripciones) ---
  const orosi = await prisma.ride.create({
    data: {
      titulo: "Rodada Valle de Orosi",
      descripcion:
        "Ruta panorámica por el Valle de Orosi: cafetales, miradores y la represa de Cachí. Ritmo relajado, apta para todo tipo de motos de carretera.",
      descripcionLarga:
        "Salimos temprano desde La Sabana rumbo a Cartago. Subimos al mirador del Valle de Orosi para la foto obligada con vista a la Basílica de Ujarrás, hacemos una parada técnica junto a la represa de Cachí y cerramos con almuerzo en un mirador con vista al valle. Ruta ideal para quienes arrancan en el mundo de las rodadas grupales.",
      fecha: new Date("2026-07-18T00:00:00.000Z"),
      estado: "proximo",
      publicado: true,
      dificultad: "facil",
      distanciaKm: 120,
      horaSalida: "07:00",
      lugarSalidaNombre: "Parque La Sabana",
      lugarSalidaDireccion: "Sabana Norte, San José, Costa Rica",
      salidaLat: 9.9355,
      salidaLng: -84.1413,
      destinoNombre: "Restaurante Mirador Orosi",
      destinoDireccion: "Orosi, Cartago, Costa Rica",
      destinoLat: 9.8398,
      destinoLng: -83.8663,
      tomaInscripciones: true,
      cuposMax: 20,
      montoApartado: 10000,
      fechaLimitePago: new Date("2026-07-10T12:00:00.000Z"),
      incluye: [
        "Ruta guiada y coordinada por Liam y Ash",
        "Paradas para fotos y café",
        "Almuerzo en el mirador con vista al valle",
      ],
      noIncluye: ["Gasolina", "Gastos personales", "Seguro de la moto"],
      requisitos: [
        "Licencia tipo A vigente",
        "Casco y equipo de protección",
        "Moto de carretera al día",
      ],
      fotos: [
        "https://picsum.photos/seed/sabana1/800/600",
        "https://picsum.photos/seed/sabana2/800/600",
      ],
      paradas: [
        {
          nombre: "Mirador Valle de Orosi",
          descripcion: "Vista panorámica del valle y la Basílica de Ujarrás.",
          lat: 9.827,
          lng: -83.868,
          fotos: [
            "https://picsum.photos/seed/orosi1/800/600",
            "https://picsum.photos/seed/orosi2/800/600",
          ],
          orden: 1,
        },
        {
          nombre: "Represa de Cachí",
          descripcion: "Parada técnica junto a la represa hidroeléctrica.",
          lat: 9.8186,
          lng: -83.8094,
          fotos: ["https://picsum.photos/seed/cachi1/800/600"],
          orden: 2,
        },
      ],
      campos: [
        {
          etiqueta: "Contacto de emergencia",
          clave: "contacto_emergencia",
          tipo: "texto",
          opciones: [],
          requerido: true,
          ayuda: "Nombre y teléfono de alguien a quien contactar.",
          orden: 1,
          activo: true,
        },
        {
          etiqueta: "Talla de chaqueta",
          clave: "talla_chaqueta",
          tipo: "select",
          opciones: ["S", "M", "L", "XL"],
          requerido: false,
          ayuda: null,
          orden: 2,
          activo: true,
        },
      ],
    },
  });

  // --- Ride próximo 2: Ruta de los Santos (con ruta e inscripciones) ---
  await prisma.ride.create({
    data: {
      titulo: "Ruta de los Santos",
      descripcion:
        "Zona cafetalera de altura entre curvas: San Marcos, Santa María y San Pablo de Tarrazú. Curvas suaves y clima fresco.",
      fecha: new Date("2026-08-15T00:00:00.000Z"),
      estado: "proximo",
      publicado: true,
      dificultad: "moderada",
      distanciaKm: 160,
      horaSalida: "06:30",
      lugarSalidaNombre: "Parque La Sabana",
      lugarSalidaDireccion: "Sabana Norte, San José, Costa Rica",
      salidaLat: 9.9355,
      salidaLng: -84.1413,
      destinoNombre: "San Pablo de Tarrazú",
      destinoDireccion: "Tarrazú, San José, Costa Rica",
      destinoLat: 9.6544,
      destinoLng: -84.0086,
      tomaInscripciones: true,
      cuposMax: 15,
      montoApartado: 10000,
      fechaLimitePago: new Date("2026-08-07T12:00:00.000Z"),
      incluye: [
        "Recorrido por la zona de los Santos",
        "Parada de café de altura",
        "Grupo y carro de apoyo",
      ],
      noIncluye: ["Alimentación", "Gasolina", "Hospedaje"],
      requisitos: [
        "Licencia tipo A vigente",
        "Experiencia en curvas de montaña",
        "Equipo de protección completo",
      ],
      fotos: ["https://picsum.photos/seed/santos1/800/600"],
      paradas: [
        {
          nombre: "Mirador de San Marcos",
          descripcion: "Café de altura y vista a las montañas de Tarrazú.",
          lat: 9.66,
          lng: -84.02,
          fotos: [],
          orden: 1,
        },
      ],
    },
  });

  // --- Ride realizado: Volcán Irazú (solo galería de fotos + videos) ---
  await prisma.ride.create({
    data: {
      titulo: "Volcán Irazú",
      descripcion:
        "Subida al punto más alto de Costa Rica accesible en moto. Frío, nubes y cráteres de otro planeta.",
      descripcionLarga:
        "Una de nuestras rodadas favoritas: 3.400 metros de altura, temperaturas de un solo dígito y un paisaje lunar en la cima. Revisá las fotos y los videos del recorrido.",
      fecha: new Date("2026-05-10T00:00:00.000Z"),
      estado: "pasado",
      publicado: true,
      dificultad: "moderada",
      distanciaKm: 140,
      horaSalida: "06:00",
      lugarSalidaNombre: "Cartago Centro",
      lugarSalidaDireccion: "Cartago, Costa Rica",
      salidaLat: 9.8644,
      salidaLng: -83.9194,
      destinoNombre: "Cráter del Volcán Irazú",
      destinoDireccion: "Parque Nacional Volcán Irazú",
      destinoLat: 9.9791,
      destinoLng: -83.8514,
      paradas: [
        {
          nombre: "Cot",
          descripcion: "Última parada antes de la subida final.",
          lat: 9.905,
          lng: -83.865,
          fotos: [],
          orden: 1,
        },
      ],
      fotos: [
        "https://picsum.photos/seed/irazu1/1200/800",
        "https://picsum.photos/seed/irazu2/1200/800",
        "https://picsum.photos/seed/irazu3/1200/800",
        "https://picsum.photos/seed/irazu4/1200/800",
      ],
      videos: [
        {
          plataforma: "youtube",
          url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
          titulo: "Resumen de la rodada al Irazú",
        },
        {
          plataforma: "tiktok",
          url: "https://www.tiktok.com/@scout2015/video/6718335390845095173",
          titulo: "Clip en la cima",
        },
      ],
    },
  });

  console.log("Seed completo: SiteConfig + 3 rides (2 próximos, 1 realizado).");
  console.log(`Ride con inscripciones de ejemplo: ${orosi.titulo} (${orosi.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
