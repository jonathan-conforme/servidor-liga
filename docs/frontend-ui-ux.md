# Mejora del Frontend: análisis, cambios y recomendaciones

Alcance: solo capa visual (React/Inertia, Tailwind, MUI). No se tocó backend, rutas, servicios, permisos ni `package.json`. No se instaló ninguna dependencia.

## 1. Tecnologías detectadas (según `package.json` y configuración)

| Capa | Tecnología |
|---|---|
| Backend | Laravel (PHP 8.2+), Spatie Permission, Reverb (broadcasting) |
| Puente | Inertia.js 2 (`@inertiajs/react`) |
| UI | React 18, Material UI 9 (`@mui/material`, `@mui/icons-material`), Emotion |
| Estilos | Tailwind CSS 3 + `@tailwindcss/forms`, PostCSS, Autoprefixer |
| Utilidades UI | `@headlessui/react`, `@heroicons/react`, `sweetalert2`, `html-to-image` |
| Tiempo real | `laravel-echo`, `pusher-js`, `@laravel/echo-react` |
| Build | Vite 7, `laravel-vite-plugin`, alias `@` → `resources/js` |

Convenciones del proyecto: dominio en español, páginas en `Pages/<Rol>/<Módulo>/`, layouts por rol (`TenantLayout`, `AdminLayout`, `PublicLayout`, `GuestLayout`).

## 2. Estado inicial y problemas UI/UX encontrados

1. **MUI sin tema.** Ninguna página usaba `ThemeProvider`: botones, diálogos e inputs MUI salían en azul por defecto, distinto del índigo del layout.
2. **Componentes base de Breeze sin adaptar.** `PrimaryButton`, `SecondaryButton`, `DangerButton`, `TextInput`, `Modal` estaban en gris, mayúsculas y `rounded-md`, sin relación con el panel.
3. **Avisos bloqueantes.** `FlashMessage` abría un modal a pantalla completa por cada éxito o error y obligaba a pulsar "Aceptar".
4. **Dashboard del panel vacío.** Mostraba el texto "holap" y usaba un `<h2>` dentro de un `<h1>`.
5. **Tablas inconsistentes.** 16 archivos tienen tablas; 6 usaban el estilo legado (`bg-gray-200`, `font-light`, `shadow-md`) que choca con la paleta slate/indigo.
6. **Accesibilidad.** Sin enlace de salto, sin `aria-current` en el menú, sin cierre con Escape ni bloqueo de scroll en el menú móvil, sin estilos de foco coherentes.
7. **Tipografía.** Se cargaba Figtree 400/500/600, pero la UI usa `font-bold`/`font-extrabold`: el navegador sintetizaba el negrita.
8. **Barra de progreso de Inertia** en gris, fuera de paleta.
9. **Iconos mezclados.** MUI Icons en 40 archivos y Heroicons en 4.
10. **Detalles de código/markup.** `app.blade.php` tenía una comilla sobrante en `class="notranslate""`; el layout usa `shadow-xs`, clase que no existe en Tailwind 3 (se ignora en silencio).

## 3. Mejoras implementadas

**Base de diseño**
- `resources/js/theme.js` (nuevo) + `ThemeProvider` en `app.jsx`: paleta índigo/slate, Figtree, radios de 10–16 px, botones sin mayúsculas, diálogos y campos coherentes. Afecta a todos los módulos MUI a la vez.
- `resources/css/app.css`: foco visible global, respeto de `prefers-reduced-motion`, color de selección, y clases reutilizables `.data-table`, `.badge` (+ variantes), `.card`, `.skeleton`.
- `app.blade.php`: pesos 700 y 800 de Figtree; corrección de la comilla sobrante.

**Componentes**
- Restilados: `PrimaryButton`, `SecondaryButton`, `DangerButton`, `TextInput`, `InputLabel`, `InputError`, `Checkbox`, `Modal`. Mismas props y API.
- `FlashMessage`: de modal bloqueante a **toast** (arriba a la derecha, se cierra solo, `role="status"/"alert"`, errores permanecen más tiempo). Mismo contrato `flash.success|error|warning|info`.
- **Nuevos:** `PageHeader`, `EmptyState`, `StatusBadge`, `StatCard` (con estado de carga).

**Layout y páginas**
- `TenantLayout`: enlace "Saltar al contenido", `aria-current`, `aria-expanded`, cierre con Escape, bloqueo de scroll en móvil, `header` admite string o JSX sin anidar encabezados.
- `Layouts/tenantMenu.jsx` (nuevo): el menú (rutas, permisos y roles intactos) sale del layout y es la única fuente para el sidebar y el Dashboard. Elimina duplicación.
- `Tenant/Dashboard.jsx`: saludo, accesos rápidos y módulos por sección, filtrados por los permisos del usuario, con estado vacío.
- Tablas de **Equipos, Jugadores, Torneos, Categorías, Jornadas e Inscripciones**: solo cambios de clases (cabecera, filas, insignias de estado, contenedor).

## 4. Archivos

Creados: `resources/js/theme.js`, `Layouts/tenantMenu.jsx`, `Components/{PageHeader,EmptyState,StatusBadge,StatCard}.jsx`, este documento.
Modificados: `app.jsx`, `app.css`, `app.blade.php`, `TenantLayout.jsx`, `Dashboard.jsx`, `FlashMessage.jsx`, los 8 componentes base listados arriba y las 6 páginas de listado.

## 5. Recomendaciones de diseño (sin dependencias nuevas)

1. **Migrar el resto de tablas** (10 archivos) a `.data-table` + `StatusBadge` + `EmptyState`. Ejemplo: `<table className="data-table">`.
2. **Usar `PageHeader`** en todas las páginas para unificar título, descripción y botón principal.
3. **Estados de carga:** usar `.skeleton` y `StatCard loading` mientras llegan datos con `router.on('start'/'finish')` o props diferidas de Inertia.
4. **Elegir una sola librería de iconos.** Mantener MUI Icons (ya está en 40 archivos) y retirar Heroicons cuando convenga.
5. **Unificar los avisos.** Hay tres mecanismos: `FlashMessage` (toast), `useFlashMessages` con SweetAlert2 (hoy sin montar: `App` en `app.jsx` no se usa) y `Swal` suelto. Dejar solo el toast para avisos y SweetAlert2 solo para confirmaciones destructivas.
6. **Padding doble:** `TenantLayout` envuelve el contenido en una tarjeta con `p-5` y muchas páginas añaden otro `p-6`. Quitar el interior al migrar cada página.
7. **Tailwind:** reemplazar `shadow-xs` por `shadow-sm`, o actualizar a Tailwind 4. Hoy conviven `tailwindcss@3` y `@tailwindcss/vite@4` en `package.json`, pero solo se usa el de PostCSS (v3).
8. **Renombrar** `SuperAdmin/Config/Indes.jsx` (typo) y mover `Pages/Hooks` fuera de `Pages/`, porque Vite lo trata como páginas Inertia por el `import.meta.glob`.
9. Replicar el mismo tratamiento (tema, tokens, accesibilidad) en `AdminLayout` y `PublicLayout`.

## 6. Librerías que valdría la pena incorporar (NO instaladas, requieren autorización)

| Librería | Para qué | Problema que resuelve | Ventajas | Inconvenientes | Alternativa con lo ya instalado |
|---|---|---|---|---|---|
| `recharts` | Gráficos | Estadísticas de liga (goles por jornada, asistencia) hoy inexistentes | API declarativa para React, ligera | Peso adicional de bundle; otra pieza a mantener | Barras/líneas con SVG + Tailwind; `.skeleton` y `StatCard` ya cubren KPIs |
| `@fontsource/figtree` | Autoalojar la fuente | Dependencia de `fonts.bunny.net` y FOUT | Rendimiento y privacidad, funciona offline | Añade assets al build | Mantener Bunny Fonts (ya con pesos 700/800) |
| `react-hook-form` | Formularios | Formularios largos (Inscripciones, Partidos) con mucho estado manual | Menos re-renders, validación por campo | Cambia el patrón actual con `useForm` de Inertia; migración gradual | `useForm` de Inertia + `InputError` |
| `framer-motion` | Animaciones | Transiciones de página y listas | Animaciones fluidas y declarativas | Peso considerable | Transiciones Tailwind y `Transition` de Headless UI |
| `@tanstack/react-table` | Tablas avanzadas | Orden, filtros y columnas en listados grandes | Muy flexible, sin estilos propios | Más código por tabla | Orden y filtros en servidor con Inertia + `.data-table` |

## 7. Limitaciones de esta entrega

- No había `node_modules` ni acceso a npm, así que **no se ejecutó `vite build` ni se vio la interfaz en el navegador**. Los 24 archivos JS/JSX tocados pasan una comprobación de sintaxis con esbuild; falta la prueba visual.
- Antes de desplegar: `npm install && npm run build` y revisar Dashboard, Equipos, un modal y un aviso flash.
