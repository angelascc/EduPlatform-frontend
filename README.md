# Eduplatform · Frontend

Interfaz web de Eduplatform desarrollada con Next.js 16 (App Router), React 19, TypeScript y Tailwind CSS 4.

La ruta `/` muestra la portada de bienvenida. La barra de navegación y el pie de página se comparten entre todas las rutas. **Puedes abrir la portada sin iniciar el backend ni configurar variables de entorno.**

## Desarrollo local

Se recomienda Node.js 24 con npm. Desde la raíz de `eduplatform_frontend`, ejecuta estos comandos en el orden indicado.

```bash
npm ci
npm run dev
```

Abre [http://localhost:3001](http://localhost:3001). El puerto está definido en [package.json](package.json).

## Conexión con el backend

En desarrollo local, la API utiliza el puerto **3000**. El cliente de Better Auth en [src/lib/auth-client.ts](src/lib/auth-client.ts) envía las solicitudes a `/api/auth` con la cookie de sesión. La barra de navegación consulta la sesión al cargar la página.

Para cambiar el origen de la API, crea o edita `.env.local` en la raíz del frontend y asigna el siguiente valor a la variable de [.env.example](.env.example).

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Las variables con el prefijo `NEXT_PUBLIC_` pueden quedar expuestas en el navegador. Evita guardar secretos en ellas.

## Autenticación

Inicia el backend con `FRONTEND_URL=http://localhost:3001` y `BETTER_AUTH_URL=http://localhost:3000`. Abre el frontend con `localhost` para que el origen coincida con la configuración del backend.

| Ruta | Función |
| --- | --- |
| [/register](http://localhost:3001/register) | Registro con nombre, correo y contraseña. El servidor asigna el rol `user`. |
| [/login](http://localhost:3001/login) | Inicio de sesión con correo y contraseña. |
| [/forgot-password](http://localhost:3001/forgot-password) | Solicitud del enlace de recuperación. |
| `/reset-password` | Nueva contraseña mediante el enlace del correo. |
| [/account](http://localhost:3001/account) | Datos de la sesión, cambio de contraseña y cierre de sesión. |

Para enviar correos de recuperación, configura `RESEND_API_KEY` y `MAIL_FROM` únicamente en el backend. El cambio de contraseña desde la cuenta cierra las demás sesiones.

## Dónde hacer cambios

| Archivo | Función |
| --- | --- |
| [src/app/page.tsx](src/app/page.tsx) | Contenido de la portada `/`. |
| [src/app/layout.tsx](src/app/layout.tsx) | Layout raíz, idioma, metadatos y favicon. Renderiza `Navbar` y `Footer` alrededor de `children`. |
| [src/components/layout/Navbar.tsx](src/components/layout/Navbar.tsx) | Navegación y panel «Sobre nosotros». |
| [src/components/layout/Footer.tsx](src/components/layout/Footer.tsx) | Pie de página con el año actual. |
| [src/components/layout/Brand.tsx](src/components/layout/Brand.tsx) | Enlace de marca compartido por la barra de navegación y el pie de página. |
| [src/app/globals.css](src/app/globals.css) | Tema de Tailwind, tipografía, colores y fondo de la portada. |

Los componentes usan clases de Tailwind. Para cambiar los colores de toda la interfaz, edita las variables de `@theme` en `globals.css`. Por ejemplo, `--color-brand` define el color de `text-brand`.

El logo y el favicon usan [public/book_favicon.png](public/book_favicon.png). La ilustración de la portada está en [public/paisaje.svg](public/paisaje.svg).

## Verificación y producción

| Comando | Función |
| --- | --- |
| `node --test tests/auth.test.mjs` | Prueba Better Auth en memoria con Node.js 24, sin base de datos ni envío de correos. |
| `npm run lint` | Analiza el código con ESLint. |
| `npx next typegen && npx tsc --noEmit` | Genera los tipos de las rutas y comprueba TypeScript sin emitir JavaScript. |
| `npm run build` | Compila la aplicación para producción. |
| `npm start` | Sirve la compilación en el puerto 3001. Detén antes el servidor de desarrollo si ocupa ese puerto. |
