# Eduplatform · Frontend

Interfaz web de Eduplatform desarrollada con Next.js 16 (App Router), React 19, TypeScript y Tailwind CSS 4.

Los iconos de la interfaz provienen de [Lucide React](https://lucide.dev/icons/). Importa cada icono por nombre desde `lucide-react`.

La ruta `/` muestra la portada de bienvenida. La barra de navegación y el pie de página se comparten entre todas las rutas. **Puedes abrir la portada sin iniciar el backend ni configurar variables de entorno.**

## Desarrollo local

Se recomienda Node.js 24 con npm. Desde la raíz de `eduplatform_frontend`, ejecuta estos comandos en el orden indicado.

```bash
npm ci
npm run dev
```

Abre [http://localhost:3001](http://localhost:3001). El puerto está definido en [package.json](package.json).

## Conexión con el backend

En desarrollo local, la API utiliza el puerto **3000**. El cliente de Better Auth en [src/services/auth-client.ts](src/services/auth-client.ts) envía las solicitudes a `/api/auth` con la cookie de sesión. La barra de navegación consulta la sesión al cargar la página.

Para cambiar el origen de la API, crea o edita `.env.local` en la raíz del frontend y asigna el siguiente valor a la variable de [.env.example](.env.example).

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Las variables con el prefijo `NEXT_PUBLIC_` pueden quedar expuestas en el navegador. Evita guardar secretos en ellas.

## Archivos en Tigris

Los avatares, las portadas, los videos y los archivos de lecciones y recursos se guardan en un bucket privado de Tigris. El navegador envía el archivo como cuerpo binario a la API con su tipo MIME y la sesión de Better Auth. La API valida los permisos y transmite el archivo a Tigris. Al terminar el envío, el formulario espera la confirmación del guardado.

Configura las credenciales y el bucket de Tigris únicamente en el backend. El frontend utiliza `NEXT_PUBLIC_API_URL` y las URL de medios que devuelve la API. Comprueba que `API_PUBLIC_URL` en el servidor coincida con el origen público de la API. Los reproductores usan esas URL directamente para permitir solicitudes por rango.

Si ya había archivos locales, deben estar en el bucket con sus rutas relativas originales bajo `avatars/`, `courses/` y `lessons/`. Las URL de la API se mantienen.

## Autenticación

Inicia el backend con `FRONTEND_URL=http://localhost:3001` y `BETTER_AUTH_URL=http://localhost:3000`. Abre el frontend con `localhost` para que el origen coincida con la configuración del backend.

| Ruta | Función |
| --- | --- |
| [/register](http://localhost:3001/register) | Registro con nombre, correo y contraseña. El servidor asigna el rol `user`. |
| [/login](http://localhost:3001/login) | Inicio de sesión con correo y contraseña. |
| [/forgot-password](http://localhost:3001/forgot-password) | Solicitud del enlace de recuperación. |
| `/reset-password` | Nueva contraseña mediante el enlace del correo. |
| [/account](http://localhost:3001/account) | Editar perfil, Mi cuenta, Mi plan y Mis pagos. El cambio de contraseña está en Mi cuenta. |

Para enviar correos de recuperación, configura `RESEND_API_KEY` y `MAIL_FROM` únicamente en el backend. El cambio de contraseña desde la cuenta cierra las demás sesiones.

## Edición de cursos

Desde el menú de cuenta puedes cerrar sesión. En **Editar perfil**, el nombre de usuario es único y se guarda en minúsculas. El rol de trabajo describe tu ocupación y no modifica tus permisos. La foto se sube desde el menú lateral (JPG, PNG, GIF o WebP de hasta 10 MB).

El [panel docente](http://localhost:3001/teaching) muestra los cursos publicados, los alumnos únicos, los certificados emitidos y la media de todas las valoraciones. Incluye los cursos del docente en cualquier estado. Cada alumno con una compra pagada o una membresía activa pagada se cuenta una vez por curso y una sola vez en el total. Se excluye al propio docente.
En [Valoraciones](http://localhost:3001/teaching/reviews), cada docente puede consultar las opiniones de todos sus cursos, incluso los archivados, y filtrarlas por curso y puntuación.
En [Certificados](http://localhost:3001/teaching/certificates), el docente puede buscar al alumno que recibió cada certificado, filtrar por curso y consultar la fecha de emisión y el código.

Los docentes pueden editar sus propios cursos desde [Gestionar cursos](http://localhost:3001/teaching/courses). Los administradores pueden editar cualquier curso desde [Administración → Cursos](http://localhost:3001/admin?view=courses) mediante el icono de edición.

Las fichas de gestión usan `/admin/courses/[id]` para administradores y `/teaching/courses/[id]` para docentes. Al recargar la página o abrir el enlace directamente se mantiene el panel correspondiente. El ID de la tabla enlaza a `/courses/[id]`, que abre la gestión para administradores y docentes propietarios o el catálogo para otros visitantes si el curso está publicado. **Vista del curso** abre la ficha pública en `/courses/[slug]`.

Desde ambos paneles, abre la ficha de un curso y selecciona **Valoraciones** para ver su puntuación media y las opiniones de sus alumnos. Esta consulta está disponible para cursos publicados. En la pestaña **Certificados** puedes ver quién recibió un certificado de ese curso, la fecha de emisión y el código.

| Sección | Ruta | Acciones |
| --- | --- | --- |
| Información general | `/courses/[id]/edit` | Editar datos, portada, video de presentación, categorías y precio. Seleccionar borrador, publicado o archivado y guardar los cambios. |
| Contenido del curso | `/courses/[id]/edit/curriculum` | Crear módulos, desplegarlos para añadir lecciones, editar títulos y descripciones, cambiar el orden y eliminar contenido. |
| Recursos | `/courses/[id]/edit/resources` | Elegir módulo y lección, subir y reemplazar archivos y configurar si se permite la descarga. |

En **Información general**, elige una portada horizontal (JPG, PNG, WebP o GIF de hasta 10 MB) y un video de presentación (MP4 o WebM de hasta 500 MB). Ambos son opcionales. Puedes previsualizarlos, reemplazarlos o quitarlos. Los cambios se aplican al guardar y se muestra el progreso de cada subida. El catálogo, la ficha y Mi aprendizaje muestran únicamente las portadas subidas al curso. Cuando un curso no tiene portada, se muestra sin imagen.

La portada y el video de presentación son públicos cuando el curso está publicado.

**Eliminar un módulo también elimina sus lecciones, recursos y progreso asociado.** El editor pide confirmación antes de eliminar contenido.

Las flechas de orden intercambian dos posiciones mediante varias solicitudes `PATCH`. Si alguna falla, el editor intenta restaurar el orden anterior y consulta de nuevo la lista. Comprueba el resultado antes de repetir la operación.

## Aula virtual

En **Mi aprendizaje**, selecciona una tarjeta para abrir la ficha del curso. Desde allí, pulsa **Ir al aula** para continuar en la primera lección pendiente. Si ya terminaste el curso, se abre la primera. Cada lección tiene un enlace directo con el formato `/courses/[id]/learn?lesson=[lessonId]`.

Al completar todas las lecciones de un curso publicado, puedes valorarlo desde el aula o desde **Opiniones de estudiantes** en la ficha del curso. Elige entre 1 y 5 estrellas y, si quieres, añade un comentario de hasta 2000 caracteres. Puedes editar tu valoración mientras tengas acceso y el curso siga completo. Las opiniones muestran tu nombre y tu foto de perfil, o un icono si no tienes foto. El autor no puede valorar su propio curso.

En **Contenido del curso**, despliega un módulo y pulsa **Añadir lección** o **Editar** en una lección existente. En **Archivo de la lección** elige una imagen, un audio, un video o un documento. Al guardar se reemplaza únicamente el archivo principal. El archivo principal se consulta en el detalle de la lección y se muestra en el aula. Si es un PDF, se muestra en el visor del aula. En la pestaña **Recursos**, pulsa **Ver PDF** para leer un documento adicional en la misma página. Los recursos adicionales se gestionan por separado, incluidos los videos. Si falla, puedes reintentar sin duplicar la lección.

Para gestionar cada archivo por separado, abre **Recursos**, selecciona la lección y pulsa **Añadir recurso**. El nombre y el archivo son obligatorios. Al editar un recurso también debes seleccionar un archivo, incluso si solo cambias el nombre o el permiso de descarga. El tipo se detecta automáticamente.

- Imágenes JPG, PNG, WebP y GIF de hasta 10 MB, con vista previa en el editor y el aula.
- Videos MP4 y WebM de hasta 500 MB.
- PDF, DOC, DOCX, XLSX, PPTX, MP3, WAV, OGG y ZIP de hasta 50 MB.

Para reproducir o descargar archivos de lecciones, la API requiere una sesión con acceso al curso.

El botón **Marcar como completada** guarda el avance en la API. Pulsa **Completada** para deshacerlo. Los docentes del curso y los administradores sin inscripción pueden abrir la vista previa desde el editor sin registrar progreso.

## Dónde hacer cambios

| Archivo | Función |
| --- | --- |
| [src/app/page.tsx](src/app/page.tsx) | Contenido de la portada `/`. |
| [src/app/layout.tsx](src/app/layout.tsx) | Layout raíz, idioma, metadatos y favicon. Renderiza `Navbar` y `Footer` alrededor de `children`. |
| [src/components/layout/Navbar.tsx](src/components/layout/Navbar.tsx) | Catálogo, buscador y navegación según la sesión. |
| [src/components/layout/Footer.tsx](src/components/layout/Footer.tsx) | Pie de página y panel «Sobre nosotros». |
| [src/components/form](src/components/form) | Formularios, campos, filtros, selectores y controles de subida. |
| [src/components/media](src/components/media) | Avatares, portadas, reproductores y vista previa de archivos. |
| [src/components/ui](src/components/ui) | Paginación y estados de carga o error compartidos. |
| [src/components/account](src/components/account) y [admin](src/components/admin) | Panel de cuenta y administración. |
| [src/components/auth](src/components/auth) | Menú de perfil, enlaces de sesión y cierre de sesión. |
| [src/components/courses](src/components/courses) y [learning](src/components/learning) | Catálogo, gestión de cursos, biblioteca y aula. |
| [src/hooks](src/hooks) | Hooks de React para listas, contenido y contexto del editor. |
| [src/services](src/services) | Cliente de Better Auth, peticiones a la API, consultas por sección y subida de archivos. |
| [src/lib](src/lib) | Tipos, validaciones y funciones para procesar los datos. |
| [src/styles](src/styles) | Estilos globales y clases de Tailwind compartidas por formularios, editor y aula. |
| [src/components/editor](src/components/editor) | Panel de edición, permisos de la interfaz y gestión del contenido. |
| [src/components/layout/Brand.tsx](src/components/layout/Brand.tsx) | Enlace de marca compartido por la barra de navegación y el pie de página. |
| [src/styles/globals.css](src/styles/globals.css) | Tema de Tailwind, tipografía, colores y fondo de la portada. |

Los componentes usan clases de Tailwind. Para cambiar los colores de toda la interfaz, edita las variables de `@theme` en `globals.css`. Por ejemplo, `--color-brand` define el color de `text-brand`.

El logo y el favicon usan [public/book_favicon.png](public/book_favicon.png). La ilustración de la portada está en [public/paisaje.svg](public/paisaje.svg).

## Verificación y producción

| Comando | Función |
| --- | --- |
| `node --test tests/*.test.mjs` | Ejecuta todas las pruebas, incluidas las de permisos, orden y recursos del curso. |
| `node --test tests/auth.test.mjs` | Prueba Better Auth en memoria con Node.js 24, sin base de datos ni envío de correos. |
| `npm run lint` | Analiza el código con ESLint. |
| `npx next typegen && npx tsc --noEmit` | Genera los tipos de las rutas y comprueba TypeScript sin emitir JavaScript. |
| `npm run build` | Compila la aplicación para producción. |
| `npm start` | Sirve la compilación en el puerto 3001. Detén antes el servidor de desarrollo si ocupa ese puerto. |
