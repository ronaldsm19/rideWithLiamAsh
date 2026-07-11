import nodemailer from "nodemailer";
import type { Ride, Solicitud } from "@prisma/client";

const formateadorFecha = new Intl.DateTimeFormat("es-CR", {
  timeZone: "America/Costa_Rica",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function obtenerTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

type RideEmail = Pick<
  Ride,
  "titulo" | "fecha" | "horaSalida" | "lugarSalidaNombre" | "lugarSalidaDireccion"
>;

function construirMensaje(
  solicitud: Pick<Solicitud, "nombreCompleto" | "estado" | "motivoRechazo">,
  ride: RideEmail
) {
  const fecha = formateadorFecha.format(ride.fecha);
  const lineasSalida: string[] = [];
  if (ride.horaSalida) lineasSalida.push(`Hora de salida: ${ride.horaSalida}`);
  if (ride.lugarSalidaNombre) {
    const direccion = ride.lugarSalidaDireccion ? ` (${ride.lugarSalidaDireccion})` : "";
    lineasSalida.push(`Punto de salida: ${ride.lugarSalidaNombre}${direccion}`);
  }

  if (solicitud.estado === "aprobada") {
    return {
      asunto: `¡Tu lugar en "${ride.titulo}" está confirmado!`,
      texto: [
        `Hola ${solicitud.nombreCompleto},`,
        "",
        `¡Buenas noticias! Tu solicitud para "${ride.titulo}" fue aprobada.`,
        "",
        `Fecha: ${fecha}`,
        ...lineasSalida,
        "",
        "Te esperamos. ¡Nos vemos en la ruta!",
      ].join("\n"),
    };
  }

  return {
    asunto: `Sobre tu solicitud para "${ride.titulo}"`,
    texto: [
      `Hola ${solicitud.nombreCompleto},`,
      "",
      `Gracias por tu interés en "${ride.titulo}". Por esta vez no podemos confirmar tu lugar.`,
      "",
      `Motivo: ${solicitud.motivoRechazo ?? "No especificado"}`,
      "",
      "¡Esperamos contar con vos en un próximo ride!",
    ].join("\n"),
  };
}

export async function enviarNotificacionEstado(
  solicitud: Pick<Solicitud, "nombreCompleto" | "correo" | "estado" | "motivoRechazo">,
  ride: RideEmail
) {
  if (process.env.EMAIL_ENABLED !== "true") return;

  const { asunto, texto } = construirMensaje(solicitud, ride);

  try {
    await obtenerTransporter().sendMail({
      from: process.env.SMTP_FROM,
      to: solicitud.correo,
      subject: asunto,
      text: texto,
    });
  } catch (error) {
    console.error("No se pudo enviar el correo de notificación:", error);
  }
}
