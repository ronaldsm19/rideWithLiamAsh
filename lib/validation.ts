import { z } from "zod";

export const solicitudSchema = z.object({
  rideId: z.string().trim().min(1, "Falta el ride al que te querés inscribir"),
  nombreCompleto: z
    .string()
    .trim()
    .min(1, "El nombre completo es obligatorio")
    .max(120, "El nombre es demasiado largo"),
  correo: z
    .string()
    .trim()
    .min(1, "El correo es obligatorio")
    .email("Ingresá un correo válido"),
  marcaMoto: z
    .string()
    .trim()
    .min(1, "La marca es obligatoria")
    .max(60, "La marca es demasiado larga"),
  modeloMoto: z
    .string()
    .trim()
    .min(1, "El modelo es obligatorio")
    .max(60, "El modelo es demasiado largo"),
  licenciaVigente: z.boolean(),
  cilindrada: z.coerce
    .number()
    .int("La cilindrada debe ser un número entero")
    .positive("La cilindrada debe ser mayor a 0"),
  aniosExperiencia: z.coerce
    .number()
    .int("Los años de experiencia deben ser un número entero")
    .min(0, "Los años de experiencia no pueden ser negativos"),
  equipoCasco: z.boolean(),
  equipoGuantes: z.boolean(),
  equipoChaqueta: z.boolean(),
  respuestas: z.record(z.string(), z.unknown()).optional(),
});

export type SolicitudInput = z.infer<typeof solicitudSchema>;

export const ESTADOS_SOLICITUD = ["pendiente", "aprobada", "rechazada"] as const;

export const ESTADOS_PAGO = ["sin_pagar", "aparto", "parcial", "pagado"] as const;

export const ETIQUETAS_PAGO: Record<(typeof ESTADOS_PAGO)[number], string> = {
  sin_pagar: "Sin pagar",
  aparto: "Apartó (depósito)",
  parcial: "Pago parcial",
  pagado: "Pagado",
};

export const MOTIVOS_RECHAZO_PREDEFINIDOS = [
  "No cumple con los requisitos mínimos para este ride.",
  "Ya no hay cupos disponibles. ¡Gracias! Nos vemos en el siguiente ride.",
] as const;

export const accionSolicitudSchema = z.discriminatedUnion("accion", [
  z.object({ accion: z.literal("aprobar"), confirmarSobrecupo: z.boolean().optional() }),
  z.object({
    accion: z.literal("rechazar"),
    motivoRechazo: z.string().trim().min(1, "El motivo de rechazo es obligatorio"),
  }),
  z.object({ accion: z.literal("revertir") }),
  // Editar los datos del inscrito (mismos campos que la inscripción, sin el rideId).
  z.object({
    accion: z.literal("editar"),
    ...solicitudSchema.omit({ rideId: true }).shape,
  }),
  // Registrar/actualizar el pago. montoPagado ≤ montoTotal se hace clamp en la API.
  z.object({
    accion: z.literal("registrarPago"),
    estadoPago: z.enum(ESTADOS_PAGO),
    montoTotal: z.coerce.number().int().nonnegative().optional(),
    montoPagado: z.coerce.number().int().nonnegative().default(0),
    notasPago: z.string().trim().max(500).optional().or(z.literal("")),
  }),
  // Enviar un recordatorio de pago por correo a esta persona.
  z.object({ accion: z.literal("recordarPago") }),
]);

export type AccionSolicitudInput = z.infer<typeof accionSolicitudSchema>;

/* ============================================================
   Rides y configuración del sitio (admin)
   ============================================================ */

export const ESTADOS_RIDE = ["proximo", "pasado"] as const;
export const DIFICULTADES = ["facil", "moderada", "dificil"] as const;
export const PLATAFORMAS_VIDEO = ["youtube", "tiktok"] as const;
export const TIPOS_CAMPO = ["texto", "numero", "email", "telefono", "select", "checkbox"] as const;

export const ETIQUETAS_TIPO_CAMPO: Record<(typeof TIPOS_CAMPO)[number], string> = {
  texto: "Texto",
  numero: "Número",
  email: "Correo",
  telefono: "Teléfono",
  select: "Selección (opciones)",
  checkbox: "Checkbox (sí/no)",
};

export const ETIQUETAS_DIFICULTAD: Record<(typeof DIFICULTADES)[number], string> = {
  facil: "Fácil",
  moderada: "Moderada",
  dificil: "Difícil",
};

const urlOpcional = z.union([z.string().trim().url("URL inválida"), z.literal("")]).optional();

export const videoSchema = z.object({
  plataforma: z.enum(PLATAFORMAS_VIDEO),
  url: z.string().trim().url("Pegá un link válido de YouTube o TikTok"),
  titulo: z.string().trim().max(120).optional().or(z.literal("")),
});

export const paradaSchema = z.object({
  nombre: z.string().trim().min(1, "La parada necesita un nombre"),
  descripcion: z.string().trim().optional().or(z.literal("")),
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  fotos: z.array(z.string().trim().url()).default([]),
  orden: z.coerce.number().int(),
});

export const campoFormularioSchema = z.object({
  etiqueta: z.string().trim().min(1, "La etiqueta del campo es obligatoria"),
  clave: z.string().trim().min(1, "La clave del campo es obligatoria"),
  tipo: z.enum(TIPOS_CAMPO),
  opciones: z.array(z.string().trim().min(1)).default([]),
  requerido: z.boolean(),
  ayuda: z.string().trim().optional().or(z.literal("")),
  orden: z.coerce.number().int(),
  activo: z.boolean(),
});

export const rideSchema = z
  .object({
    titulo: z.string().trim().min(1, "El título es obligatorio").max(120),
    descripcion: z.string().trim().min(1, "La descripción es obligatoria"),
    descripcionLarga: z.string().trim().optional().or(z.literal("")),
    fecha: z.coerce.date(),
    estado: z.enum(ESTADOS_RIDE),
    publicado: z.boolean().default(true),
    dificultad: z.enum(DIFICULTADES).optional(),
    distanciaKm: z.coerce.number().positive("La distancia debe ser mayor a 0").optional(),
    horaSalida: z.string().trim().optional().or(z.literal("")),
    lugarSalidaNombre: z.string().trim().optional().or(z.literal("")),
    lugarSalidaDireccion: z.string().trim().optional().or(z.literal("")),
    salidaLat: z.coerce.number().optional(),
    salidaLng: z.coerce.number().optional(),
    destinoNombre: z.string().trim().optional().or(z.literal("")),
    destinoDireccion: z.string().trim().optional().or(z.literal("")),
    destinoLat: z.coerce.number().optional(),
    destinoLng: z.coerce.number().optional(),
    paradas: z.array(paradaSchema).default([]),
    tomaInscripciones: z.boolean().default(false),
    cuposMax: z.coerce.number().int().positive().optional(),
    montoApartado: z.coerce.number().int().nonnegative().optional(),
    fechaLimitePago: z.coerce.date().optional(),
    fotos: z.array(z.string().trim().url()).default([]),
    videos: z.array(videoSchema).default([]),
    campos: z.array(campoFormularioSchema).default([]),
    incluye: z.array(z.string().trim().min(1)).default([]),
    noIncluye: z.array(z.string().trim().min(1)).default([]),
    requisitos: z.array(z.string().trim().min(1)).default([]),
  })
  .superRefine((data, ctx) => {
    if (data.tomaInscripciones && (data.cuposMax == null || data.cuposMax < 1)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cuposMax"],
        message: "Si el ride toma inscripciones, indicá el cupo máximo.",
      });
    }
    const coords = [data.salidaLat, data.salidaLng, data.destinoLat, data.destinoLng];
    const algunaCoord = coords.some((c) => c != null);
    if (algunaCoord) {
      if (coords.some((c) => c == null)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["salidaLat"],
          message: "Para el mapa hacen falta las coordenadas de salida y destino.",
        });
      }
      if (!data.lugarSalidaNombre) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["lugarSalidaNombre"], message: "Falta el nombre del punto de salida." });
      }
      if (!data.destinoNombre) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["destinoNombre"], message: "Falta el nombre del destino." });
      }
    }
  });

export type RideInput = z.infer<typeof rideSchema>;

export const siteConfigSchema = z.object({
  marca: z.string().trim().min(1, "La marca es obligatoria"),
  logoUrl: urlOpcional,
  heroTitulo: z.string().trim().optional().or(z.literal("")),
  heroSubtitulo: z.string().trim().optional().or(z.literal("")),
  heroFoto: urlOpcional,
  aboutTitulo: z.string().trim().optional().or(z.literal("")),
  aboutTexto: z.string().trim().min(1, "El texto de 'Sobre nosotros' es obligatorio"),
  aboutFotos: z.array(z.string().trim().url()).default([]),
  comunidadTexto: z.string().trim().optional().or(z.literal("")),
  whatsappNumero: z.string().trim().optional().or(z.literal("")),
  whatsappMensaje: z.string().trim().optional().or(z.literal("")),
  instagramUrl: urlOpcional,
  facebookUrl: urlOpcional,
  tiktokUrl: urlOpcional,
  youtubeUrl: urlOpcional,
  wikilocUrl: urlOpcional,
});

export type SiteConfigInput = z.infer<typeof siteConfigSchema>;
