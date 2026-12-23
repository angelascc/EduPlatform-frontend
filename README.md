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

El backend está en `../eduplatform_backend` y utiliza el puerto **3000**. La portada actual todavía no realiza peticiones a la API.

Para preparar la conexión local, crea o edita `.env.local` en la raíz del frontend y asigna el siguiente valor a la variable de [.env.example](.env.example).

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Las variables con el prefijo `NEXT_PUBLIC_` pueden quedar expuestas en el navegador. Evita guardar secretos en ellas.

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
| `npm run lint` | Analiza el código con ESLint. |
| `npx next typegen && npx tsc --noEmit` | Genera los tipos de las rutas y comprueba TypeScript sin emitir JavaScript. |
| `npm run build` | Compila la aplicación para producción. |
| `npm start` | Sirve la compilación en el puerto 3001. Detén antes el servidor de desarrollo si ocupa ese puerto. |
