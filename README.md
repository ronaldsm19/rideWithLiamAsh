# 🏍️ Ride with Liam and Ash

Sitio de comunidad para una pareja motera: rides próximos con inscripción, rides realizados
con fotos y videos, sección "Sobre nosotros" y contacto por WhatsApp. Todo el contenido es
editable desde un panel de administración, sin tocar código.

- **Página pública (`/`)**: hero, "Sobre nosotros" con carrusel, próximos rides, rides
  realizados (fotos + videos de YouTube/TikTok), CTA de comunidad por WhatsApp y footer con
  redes sociales + Wikiloc.
- **Detalle de ride (`/rides/[id]`)**: info del ride, mapa de la ruta (calles reales vía OSRM),
  galería, y formulario de inscripción con cupos.
- **Panel de administración (`/admin`)**: protegido por contraseña. CRUD de rides, edición del
  contenido del sitio, y gestión de inscripciones (aprobar/rechazar/revertir) por ride.

## Stack

- [Next.js 16](https://nextjs.org/) (App Router) + TypeScript + Tailwind CSS v4 (tema claro)
- [Prisma](https://www.prisma.io/) + MongoDB
- [react-leaflet](https://react-leaflet.js.org/) + [OSRM](https://project-osrm.org/) para la ruta
- [Zod](https://zod.dev/) para validación (cliente + servidor)
- [jose](https://github.com/panva/jose) para la sesión de admin (JWT en cookie firmada)
- [Nodemailer](https://nodemailer.com/) para notificaciones por correo (opcional)

## Requisitos previos

- Node.js 20+
- MongoDB (local con Docker o un cluster de [MongoDB Atlas](https://www.mongodb.com/atlas))

## 1. Variables de entorno

Copiá `.env.example` a `.env` y completá los valores:

```bash
cp .env.example .env
```

| Variable | Descripción |
| --- | --- |
| `DATABASE_URL` | Connection string de MongoDB (ver sección 2) |
| `ADMIN_PASSWORD` | Contraseña única para entrar a `/admin`. **Cambiala antes de desplegar.** |
| `SESSION_SECRET` | Secreto para firmar la cookie de sesión. Generá uno con `openssl rand -base64 32` |
| `NEXT_PUBLIC_OSRM_URL` | Servidor OSRM público (sin API key). Dejá el valor por defecto salvo que tengas el tuyo |
| `EMAIL_ENABLED` | `"true"` para enviar correo al aprobar/rechazar una inscripción. Por defecto `"false"` |
| `SMTP_*` | Credenciales SMTP. Solo se usan si `EMAIL_ENABLED="true"` |

> ⚠️ `.env` nunca se commitea (está en `.gitignore`). Los valores sensibles van ahí, no en el código.

## 2. Base de datos

Prisma con MongoDB requiere que el servidor corra como **replica set** (aunque sea de un nodo).

### Opción A: MongoDB local con Docker (desarrollo)

```bash
docker run -d --name ridemoto-mongo -p 27017:27017 mongo:7 --replSet rs0
docker exec -it ridemoto-mongo mongosh --eval "rs.initiate()"
```

En `.env`:

```
DATABASE_URL="mongodb://localhost:27017/rodada?replicaSet=rs0"
```

### Opción B: MongoDB Atlas (producción / sin Docker)

1. Creá un cluster gratuito (M0) en [MongoDB Atlas](https://www.mongodb.com/atlas).
2. En **Database Access**, creá un usuario con contraseña.
3. En **Network Access**, agregá tu IP (o `0.0.0.0/0` para permitir Vercel).
4. En **Connect**, copiá el string `mongodb+srv://...` y pegalo en `DATABASE_URL` (incluí el nombre de la base).

## 3. Instalación y desarrollo

```bash
npm install
npm run db:push    # sincroniza las colecciones según prisma/schema.prisma
npm run db:seed    # carga contenido de ejemplo (SiteConfig + 3 rides)
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000). El seed crea la config del sitio y tres
rides de ejemplo (2 próximos con ruta/cupos y 1 realizado con fotos + videos). Todo eso se puede
editar después desde `/admin` — no hace falta volver a tocar el seed.

## 4. Modelo de datos

- **`Ride`**: un ride, `estado` `proximo` (recibe inscripciones) o `pasado` (galería de fotos/videos).
  Incluye ruta opcional (salida/destino/paradas), `fotos[]`, `videos[]` (YouTube/TikTok), dificultad,
  distancia, y `tomaInscripciones`/`cuposMax`.
- **`Solicitud`**: una inscripción, ligada a un ride por `rideId`. Los cupos y el control de
  duplicados son **por ride**.
- **`SiteConfig`** (registro único): marca, hero, textos y fotos de "Sobre nosotros", número de
  WhatsApp y URLs de redes sociales + Wikiloc.

## 5. Panel de administración

Entrá a `/admin` (te pide la contraseña de `ADMIN_PASSWORD`). Desde ahí:

- **Rides** (`/admin/rides`): crear, editar y eliminar rides. Cada ride tiene sus fotos, videos
  (pegás el link de YouTube o TikTok), paradas y ruta. Cambiar el estado `proximo`↔`pasado` lo mueve
  entre "Próximos" y "Realizados" en el sitio.
- **Inscripciones**: dentro de cada ride que recibe inscripciones, se aprueban/rechazan/revierten
  las solicitudes. Al aprobar sobre el cupo máximo, pide confirmación.
- **Configuración del sitio** (`/admin/site`): marca, "Sobre nosotros" (texto + fotos del carrusel),
  WhatsApp y redes sociales. La marca se refleja en el nav, el footer y el título de la página.

La sesión dura 12 horas y se valida en el servidor (`middleware.ts`), no solo en el cliente.

## 6. Fotos y videos

- **Fotos**: son URLs públicas (podés usar [Supabase Storage](https://supabase.com/storage) o
  cualquier hosting). Se cargan en el admin.
- **Videos**: pegás el link de **YouTube o TikTok** en cada ride; el sitio los muestra embebidos.
  Nota: los embeds de TikTok a veces piden que el visitante esté logueado — conviene probarlos en un
  navegador real.

## 7. Notificaciones por correo (opcional)

Con `EMAIL_ENABLED="true"` y los datos `SMTP_*`, al aprobar/rechazar una inscripción se le envía un
correo al solicitante. Si no está activo, el resto de la app funciona igual.

## 8. Deploy en Vercel

1. Subí el repo a GitHub e importalo en [Vercel](https://vercel.com/new).
2. Configurá las **Environment Variables** con los valores de tu `.env` (usando **MongoDB Atlas**
   como `DATABASE_URL`).
3. La primera vez, corré `npm run db:push` y `npm run db:seed` apuntando a Atlas (desde tu máquina,
   con el `DATABASE_URL` de Atlas en `.env`).
4. Deploy.

## Notas

- Sitio con **múltiples rides** (próximos y realizados). El contenido vive en la base y se edita
  desde el admin.
- Una inscripción se considera duplicada si coincide correo + marca + modelo **para el mismo ride**
  y ya existe una con estado `pendiente` o `aprobada`.
