import nodemailer from "nodemailer";
import type { Ride, Solicitud } from "@prisma/client";
import { formatearColones } from "@/lib/pago";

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
  | "titulo"
  | "fecha"
  | "horaSalida"
  | "lugarSalidaNombre"
  | "lugarSalidaDireccion"
  | "fechaLimitePago"
  | "montoApartado"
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

/**
 * Recordatorio de pago para un inscrito. Devuelve `true` si el envío de correos está
 * habilitado (SMTP configurado) y `false` si está apagado, para que la UI avise.
 */
export async function enviarRecordatorioPago(
  solicitud: Pick<Solicitud, "nombreCompleto" | "correo">,
  ride: RideEmail,
  { montoRestante }: { montoRestante: number }
): Promise<boolean> {
  if (process.env.EMAIL_ENABLED !== "true") return false;

  const saldo =
    montoRestante > 0
      ? `Tenés un saldo pendiente de ${formatearColones(montoRestante)}.`
      : "Según nuestros registros ya tenés el pago al día. Si ya completaste el pago, ignorá este mensaje.";

  const lineas: string[] = [
    `Hola ${solicitud.nombreCompleto},`,
    "",
    `Te escribimos sobre tu inscripción en "${ride.titulo}".`,
    "",
    saldo,
  ];
  if (ride.fechaLimitePago) {
    lineas.push(
      `Recordá que el ${formateadorFecha.format(ride.fechaLimitePago)} es la fecha límite para completar el pago y apartar tu campo.`
    );
  }
  if (ride.montoApartado) {
    lineas.push(`El depósito para apartar el campo es de ${formatearColones(ride.montoApartado)}.`);
  }
  lineas.push("", "Cualquier consulta respondé este correo. ¡Gracias y nos vemos en la ruta!");

  try {
    await obtenerTransporter().sendMail({
      from: process.env.SMTP_FROM,
      to: solicitud.correo,
      subject: `Recordatorio de pago — "${ride.titulo}"`,
      text: lineas.join("\n"),
    });
  } catch (error) {
    console.error("No se pudo enviar el recordatorio de pago:", error);
  }

  return true;
}
