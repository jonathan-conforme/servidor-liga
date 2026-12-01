Actúa como un Arquitecto Senior Full-Stack experto en Laravel, Inertia.js v2, React 18, Material UI v9 y Tailwind CSS. Estamos desarrollando **Liga Manager**, un SaaS multi-tenant para gestión de ligas y torneos deportivos.

### 1. LO QUE YA TENEMOS IMPLEMENTADO Y REGLAS DEL PROYECTO
- **Stack:** Laravel (PHP 8.2+), Inertia.js 2.3, React 18.3, Material UI 9 (`@mui/material`), Tailwind CSS, Vite 7, MySQL.
- **Idioma del código:** Todo el dominio (tablas, columnas, modelos, rutas, métodos y mensajes flash) se escribe en **español**.
- **Arquitectura estricta en Backend (`app/*/Tenant/`):**
  - `FormRequest` (`app/Http/Requests/Tenant/<Entidad>/`): Validación y unicidad compuesta por `tenant_id` (`Rule::unique('tabla')->where('tenant_id', auth()->user()->tenant_id)`).
  - `Controller` (`app/Http/Controllers/Tenant/`): Orquestación HTTP delgada; delega toda la lógica al `Service` y retorna `Inertia::render(...)` o `back()->with('success' | 'info', '...')`.
  - `Service` (`app/Services/Tenant/`): Asigna `tenant_id = auth()->user()->tenant_id`, genera `slug`, maneja transacciones y archivos.
  - `Model` (`app/Models/Tenant/`): Relaciones, `$fillable` y `$casts`.
- **Manejo de Archivos e Imágenes (Escudos, Fotos, Logos):**
  - Se usa `Storage::disk('public')` (`php artisan storage:link` activo). En BD se guarda únicamente la ruta relativa (`equipos/escudos/archivo.jpg`).
  - Al actualizar registros con imágenes desde React/Inertia, se envía siempre mediante `router.post(ruta, { ...data, _method: 'PUT' }, { forceFormData: true })` porque PHP no parsea `multipart/form-data` en peticiones `PUT` nativas.
  - En el `Service`, si no viene archivo nuevo en `update()`, se hace `unset($data['campo'])` para no borrar la imagen existente, y al reemplazar o eliminar se borra el archivo anterior del disco.
- **Módulos ya implementados en el panel Tenant:**
  - `tenants`, `users`, `categorias`, `torneos`, `equipos` (con subida de escudos, slugs únicos, presidente, DT), `jugadores`, `inscripciones`, `jornadas`, `partidos`, `arbitros`, `tablas` y `goleadores`.
  - Vistas en `resources/js/Pages/Tenant/` envueltas en `<TenantLayout>`, usando tablas paginadas del servidor (`paginate(15)`) y modales `Dialog` de Material UI.

---

### 2. LO QUE NOS FALTA POR CONSTRUIR HOY (PLAN DE TRABAJO)

Necesito que me ayudes a implementar estas 3 fases manteniendo exactamente nuestra arquitectura (`FormRequest` → `Controller` → `Service` → `Model` + React/MUI):

#### FASE 1: Nuevas Migraciones y Módulos Administrativos (Cierre, Fichajes y Multimedia)
Crear migraciones, modelos, FormRequests, Services, Controllers y vistas CRUD en `Pages/Tenant/` para estas 6 tablas:
1. **`campeones`:** `tenant_id`, `torneo_id`, `categoria_id`, `equipo_id`, `posicion` (default `'Campeón'`), `foto_premiacion` (nullable), índice único `['torneo_id', 'categoria_id', 'posicion']`.
2. **`noticias`:** `tenant_id`, `titulo`, `slug` (único por `tenant_id`), `resumen`, `contenido` (longText), `imagen` (nullable), `publicado` (boolean), `fecha_publicacion` (timestamp nullable).
3. **`galerias` y `fotos`:**
   - `galerias`: `tenant_id`, `titulo`, `descripcion` (nullable), `activo` (boolean).
   - `fotos`: `galeria_id` (cascadeOnDelete), `imagen`, `caption` (nullable). *(Permitir subida múltiple de fotos por galería).*
4. **`patrocinadores`:** `tenant_id`, `nombre`, `logo` (nullable), `sitio_web` (nullable), `orden` (integer), `activo` (boolean).
5. **`transferencias`:** `tenant_id`, `jugador_id`, `torneo_id`, `equipo_origen_id` (nullable, nullOnDelete), `equipo_destino_id` (nullable, nullOnDelete), `fecha_transferencia` (date), `observaciones` (nullable), `aprobada` (boolean). *(Al aprobar/crear transferencia, actualizar el `equipo_id` actual del jugador si corresponde).*

#### FASE 2: Eventos en Tiempo Real (Marcador en Vivo y Minuto a Minuto)
1. Configurar **Laravel Reverb** (`php artisan install:broadcasting`) + `laravel-echo` y `pusher-js` en el frontend.
2. Crear eventos `ShouldBroadcast`:
   - `PartidoActualizado`: se dispara desde `PartidoService` cuando cambia el marcador (`goles_local`, `goles_visitante`) o el estado (`programado`, `en_curso`, `finalizado`).
   - `EventoPartidoRegistrado`: se dispara al registrar un gol, tarjeta o incidencia en tiempo real.
3. Transmitir por canales públicos aislados por liga (`liga.{tenant_id}`).

#### FASE 3: Portal Público / Vista del Usuario Aficionado (`resources/js/Pages/Public/`)
1. Rutas públicas accesibles por el slug de la liga (`/liga/{tenant:slug}`), sin requerir inicio de sesión.
2. **Vista principal de la liga (`Public/Liga/Index.jsx`):**
   - Selector de categoría y torneo activo.
   - Marcadores en vivo / jornada actual conectados a `window.Echo.channel('liga.' + tenant.id)` para actualizar goles y estados en tiempo real sin recargar la página.
   - Tabla de posiciones y tabla de goleadores.
   - Sección de noticias publicadas, últimas transferencias, galería de fotos, cuadro de honor (`campeones`) y carrusel/footer de `patrocinadores` activos ordenados por `orden`.
3. **Vista pública de equipo (`Public/Equipos/Show.jsx`):** escudo, cuerpo técnico, plantilla de jugadores, historial de transferencias y partidos.

---

### INSTRUCCIÓN INICIAL
Empieza ahora mismo por la **FASE 1**:
1. Dame el código completo de las **migraciones** para `campeones`, `noticias`, `galerias`, `fotos`, `patrocinadores` y `transferencias`.
2. Seguido de los **Modelos Eloquent** correspondientes en `app/Models/Tenant/` con sus relaciones, `$fillable` y `$casts`.
Una vez confirmemos modelos y migraciones, pasamos a los `Services`, `Controllers` y vistas React.