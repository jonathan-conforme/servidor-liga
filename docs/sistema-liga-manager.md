# Liga Manager — Documentación Técnica y Hoja de Ruta

Plataforma SaaS multi-tenant para administración integral de ligas deportivas (`Laravel + Inertia.js 2 + React 18 + Material UI 9 + Tailwind CSS + Vite 7`).

---

## 1. Arquitectura Multi-Tenant y Flujo de Datos

Cada liga opera completamente aislada mediante `tenant_id`.
<pre>
[React: Pages/Tenant/* o Pages/Public/*]
       │  useForm() / router.post(..., { forceFormData: true })
       ▼
[routes/web.php] ──► Middleware auth / tenant (o slug público de liga)
       ▼
[FormRequest] ──► Validación + Rule::unique(...)->where('tenant_id', ...)
       ▼
[Controller] ──► Orquestación HTTP delgada
       ▼
[Service] ──► tenant_id, Slugs, Transacciones, Storage::disk('public')
       ▼
[Eloquent Model] ──► Base de Datos MySQL
       │
       ├──► Respuesta Inertia (back()->with('success', '...'))
       └──► [Opcional / Próximo] Event ShouldBroadcast ──► Laravel Reverb / Echo ──► Vista Usuario
</pre>

<br />


```mermaid
erDiagram
    tenants ||--o{ categorias : "define"
    tenants ||--o{ torneos : "organiza"
    tenants ||--o{ equipos : "afilia"
    tenants ||--o{ noticias : "publica"
    tenants ||--o{ galerias : "crea"
    tenants ||--o{ patrocinadores : "muestra"
    tenants ||--o{ transferencias : "registra"
    tenants ||--o{ campeones : "corona"

    categorias ||--o{ torneos : "agrupa"
    categorias ||--o{ campeones : "premia"
    torneos ||--o{ jornadas : "divide"
    torneos ||--o{ inscripciones : "inscribe"
    torneos ||--o{ campeones : "finaliza"
    torneos ||--o{ transferencias : "ventana"

    equipos ||--o{ jugadores : "plantilla"
    equipos ||--o{ partidos : "juega"
    equipos ||--o{ campeones : "gana"
    jugadores ||--o{ transferencias : "cambia club"
    jornadas ||--o{ partidos : "programa"
    galerias ||--o{ fotos : "contiene"
```

---

## 2. Onboarding de una liga nueva

Al registrarse, el administrador cae en `/tenant/onboarding` (5 pasos). El paso 3 deja la cuenta con datos reales: un torneo y una categoría.

| Paso | Qué hace | Dónde se guarda |
|------|----------|-----------------|
| 2. Liga | Nombre, provincia, cantón, logo y color principal | `POST /tenant/configuracion` (`ConfiguracionController@update`) |
| 3. Torneo | Primer torneo y primera categoría, en una transacción | `POST /tenant/onboarding/torneo-categoria` (`OnboardingController@guardarTorneoCategoria`) |

### Ubicación (provincia y cantón)

- La fuente única es `resources/data/ecuador.json`: 24 provincias y 221 cantones.
- El frontend la importa a través de `resources/js/Pages/Utils/ecuador-data.js` (la usan también las pantallas de SuperAdmin).
- El servidor la lee con `App\Support\UbicacionEcuador` y valida que la provincia exista y que el cantón pertenezca a ella.
- Si algún día se necesita filtrar o contar ligas por cantón, agregar parroquias u otros países, se puede pasar a tablas con seeder sin cambiar los formularios.

### Formatos de torneo

Los tres formatos que acepta el backend están disponibles en el onboarding:

- **Liga (todos contra todos)**: `LIGA`.
- **Grupos + Eliminación directa**: `GRUPOS_ELIMINACION`. Pide cantidad de grupos (2 a 26) y clasificados por grupo (1 a 4). El producto debe ser 2, 4, 8 o 16 para que las llaves cuadren; el formulario avisa antes de enviar y el servidor lo valida.
- **Eliminación directa**: `ELIMINACION_DIRECTA`.

### Color de la liga

- `tenants.color_principal` (`#RRGGBB`, por defecto `#4f46e5`). Se normaliza al guardar (`#abc` pasa a `#aabbcc`).
- En el onboarding el fondo de toda la pantalla es un degradado del color elegido y cambia en vivo al moverlo. Si el color es muy claro se oscurece para mantener legible el texto blanco.

---

## 3. Registro de una liga por correo (código de 6 dígitos)

El orden es el mismo que con Google: primero se confirma el correo y después se piden los datos de la liga.

| Paso | Ruta | Qué ocurre |
|------|------|------------|
| 1 | `GET/POST /registro-liga` | Solo el correo (o el botón de Google). Se rechaza si ya tiene cuenta. |
| 2 | `GET /registro-liga/verificar` | Pantalla con las 6 casillas. Se confirma sola al completar los 6 dígitos. |
| 3 | `POST /registro-liga/verificar` | Valida el código. Si es correcto el correo queda verificado (30 min) y el código se consume. |
| 4 | `GET/POST /registro-liga/completar` | Mismo formulario que tras Google: nombre, liga, cédula y celular. Crea la liga, inicia sesión y va al onboarding. |

Reglas del código: 6 dígitos con `random_int`, guardado solo como HMAC-SHA256 ligado al correo y a `APP_KEY`, vigencia de 15 minutos, 5 intentos, reenvío cada 60 segundos, un solo uso. La cuenta no tiene contraseña propia: se entra con Google o con el código al correo; la contraseña se puede crear luego desde "Olvidé mi contraseña".

### Por qué un código podía nacer vencido (corregido)

`registros_liga_pendientes.expira_en` era `timestamp NOT NULL` y primera columna de ese tipo. En MySQL 5.7 y MariaDB (`explicit_defaults_for_timestamp = OFF`) eso agrega `ON UPDATE CURRENT_TIMESTAMP`: cualquier `UPDATE` que no mencione la columna la pone en "ahora". Eloquent omite las columnas cuyo valor no cambió, y `emitir()` escribía el mismo `expira_en` que `store()` dentro del mismo segundo, así que el primer código llegaba vencido y el reenviado sí funcionaba. Ahora la columna es `DATETIME` (nunca se actualiza sola) y `emitir()` escribe `expira_en` con una consulta directa. La prueba `test_emitir_siempre_escribe_expira_en…` lo protege.

Para aplicar el cambio: `php artisan migrate`.

### Diseño de las pantallas de acceso

`resources/js/Components/Auth/AuthShell.jsx` es el marco de login, registro y código: encabezado con la foto de Moisés Caicedo (`public/images/moises-caicedo-chelsea.webp`, con `.jpg` de respaldo) y las franjas de Ecuador; en escritorio se muestra a pantalla completa. El formulario de la liga tras el código usa el diseño verde de `CompletarRegistroGoogle.jsx`.

En el panel izquierdo de escritorio los emojis se reemplazaron por iconos SVG de línea (trofeo, rayo, hinchada y ubicación) y el panel quedó fijo a la altura de la pantalla con espacio arriba y abajo. En pantallas de menos de 780 px de alto se oculta la lista de puntos para que nada quede encimado.

---

## 4. Índices de la base de datos

Revisión de índices contra las consultas reales del código (migración `2026_12_21_000200_agrega_indices_de_consulta`):

| Tabla | Índice | Para qué |
|-------|--------|----------|
| `users` | `cedula` | El login por cédula buscaba recorriendo toda la tabla. |
| `partidos` | `tenant_id, estado, fecha_partido` | Portal y paneles: partidos pendientes o finalizados de una liga, ordenados por fecha. |
| `partidos` | `torneo_id, estado, fecha_partido` | Lo mismo, por torneo. |
| `suscripcions` | `estado, fecha_fin` | Comando nocturno que marca como vencidas las suscripciones. |
| `registros_liga_pendientes` | `expira_en` | Depurar códigos vencidos sin recorrer la tabla. |

Lo que ya estaba bien: toda tabla con `tenant_id` lo tiene como inicio de un índice o de una llave foránea (lo comprueba `IndicesConsultaTest`), y `noticias`, `galerias`, `patrocinadores`, `torneos`, `jugadores` y `categorias` tienen índices compuestos por liga.

Pendiente a decidir:
- `users.cedula` es un índice normal, no único. La unicidad hoy la exige solo la validación; convertirlo en único requiere revisar antes que no haya cédulas repetidas.
- `tenants.cedula` tiene un índice normal y otro único (uno sobra).
- No hay tarea programada que borre los registros vencidos de `registros_liga_pendientes`.

---

## 5. Seguridad inicial y páginas de error

### `/register` cerrado

El registro abierto de Breeze creaba usuarios sin liga ni rol (recibían 403 al entrar). Ahora `GET /register` redirige con 301 a `/registro-liga` y `POST /register` ya no existe. Todo alta pasa por correo + código (o Google). Se eliminaron `RegisteredUserController` y `Auth/Register.jsx`.

### Página de inicio

`/` es el login: sin sesión redirige a `/login`; con sesión lleva al panel del usuario (`User::homeRoute()`). Se eliminó la plantilla `Welcome.jsx` de Laravel.

### Super Admin desde el `.env`

`SuperAdminSeeder` ya no tiene la contraseña escrita. Lee `config/superadmin.php`, que toma estas variables del `.env`:

| Variable | Uso |
|----------|-----|
| `SUPERADMIN_EMAIL` | Correo de acceso. **Obligatoria en producción.** |
| `SUPERADMIN_PASSWORD` | Contraseña. **Obligatoria en producción**, de 12 caracteres o más. |
| `SUPERADMIN_NOMBRE` | Nombre que se muestra. |
| `SUPERADMIN_CEDULA` | Cédula (opcional). |

Reglas:
- En **local** y **testing**, si faltan, se usan los datos de prueba de siempre (`admin@sistema.com` y `liga@sistema.com`). La liga "Liga Barrial Guayaquil" y los equipos y jugadores de ejemplo (`DatosPruebaTenantSeeder`) solo se crean en estos entornos.
- En **producción**, sin variables o con una contraseña corta, el seeder **no crea nada** y avisa por consola.
- Es repetible: usa `firstOrCreate`, así que volver a ejecutarlo no duplica usuarios ni cambia una contraseña ya definida.
- El `.env` está en `.gitignore` y no debe subirse al repositorio.

Primer arranque en producción:
```
# en el .env del servidor
SUPERADMIN_EMAIL=correo-del-dueno@dominio.ec
SUPERADMIN_PASSWORD=una-clave-larga-y-unica
php artisan migrate --force
php artisan db:seed --force
```
Después conviene cambiar la contraseña desde el panel y quitar `SUPERADMIN_PASSWORD` del `.env`.

### Páginas de error deportivas

`bootstrap/app.php` renderiza `resources/js/Pages/Errors/Error.jsx` para los errores 403, 404, 419, 500 y 503, tanto en navegación normal como en las visitas de Inertia:

| Código | Jugada | Mensaje |
|--------|--------|---------|
| 404 | Fuera de juego | La página no está en la cancha. |
| 403 | Tarjeta roja | Sin permiso para esa zona. Dentro del panel conserva el menú lateral. |
| 419 | Tiempo cumplido | La sesión expiró; recargar. |
| 500 | Falta técnica | Falló algo del lado del servidor. |
| 503 | Entretiempo | Mantenimiento. |

- Cada "0" del código se muestra como un balón.
- Las peticiones JSON (`Accept: application/json`) siguen recibiendo JSON.
- Con `APP_DEBUG=true` el 500 conserva el detalle técnico para depurar; con `APP_DEBUG=false` se muestra la página y no se filtra ningún detalle.
- Las pruebas están en `tests/Feature/ErrorPagesTest.php`.


## 6. Marca, móvil y QR de la liga

- **Logo:** `public/images/logo.webp` reemplaza al SVG anterior en `ApplicationLogo`, en el panel de acceso (`AuthShell`) y en el menú lateral.
- **Móvil:** `TenantLayout` mejora el scroll y reduce márgenes en pantallas pequeñas. Las páginas de Partidos, Equipos, Inscripciones, Torneos y Categorías se ajustan, y los botones de cabecera no se parten (`.page-header-actions` en `app.css`). Escudos y logos de equipo ahora son redondos.
- **QR de la liga:** en Configuración, el botón «QR de la liga» abre un modal con el QR del portal público (`/ligas/{slug}`), con descarga en PNG y copia del enlace.
  - **Pendiente:** el QR se genera con el servicio externo `api.qrserver.com`, por lo que la URL de la liga se envía a un tercero y depende de internet. Antes de producción conviene generarlo en local (por ejemplo con `qrcode.react`).

## 7. Estado de `main`

`main` reúne ahora todo el trabajo de las secciones 2 a 6: onboarding con ubicación y formatos, login con Google o código, registro por correo, diseño de acceso, índices, cierre de `/register`, Super Admin por `.env`, páginas de error, inicio en el login, y la marca, el móvil y el QR. También incluye los planes, suscripciones, pagos y métricas de la sección 8.

Al actualizar un entorno existente hay que ejecutar `php artisan migrate` (migraciones `2026_12_21_000100` y `2026_12_21_000200`) y `php artisan optimize:clear`.

El diseño del portal público tipo App con interruptor **no** está en `main`; sigue aparcado en las ramas `feature/portal-publico-diseno-app` y `mejora-frontend-ui-v2`.


## 8. Planes, suscripciones, pagos y métricas

### Límites por plan
Se consultan en un solo lugar: `app/Services/Tenant/PlanLimitesService.php`. Un límite vacío (`null`) significa ilimitado. Cuando se supera, se muestra un aviso (toast) y no se guarda nada.

| Límite del plan gratis | Valor |
|---|---|
| Operadores y editores (`limite_usuarios`) | 1 |
| Campeonatos (`max_torneos`) | 1 |
| Categorías (`max_categorias`) | 2 |
| Equipos por categoría | 8 |
| Equipos en total | 16 |
| Jugadores por plantilla | 18 |
| Jugadores en total | 288 |
| Alertas en vivo | No |

- El plan gratis se usa **una sola vez por liga** (`tenants.plan_gratis_usado`, regla `PlanGratisUnaVez`) y no se renueva con pagos.
- En el gratis cuentan todos los torneos creados en la suscripción; en los de pago, solo los que no han finalizado.
- No se eliminan torneos jugados o finalizados, categorías con inscripciones ni planes con suscripciones.
- Cada liga ve su plan y su consumo en **Mi plan**, incluso con la suscripción vencida.

### Panel del Super Admin
- **Planes:** la edición se hace en un modal.
- **Suscripciones:** modales de Pago, Historial y Editar. La fecha de fin solo se recalcula si cambia el plan o la fecha de inicio.
- **Pagos:** registrar y editar en modales. Un pago `PAGADO` suma la duración del plan y activa la suscripción.
- **Dashboard:** métricas con Chart.js, de todas las ligas o de una (`app/Services/SuperAdmin/DashboardService.php`).

### Actualizar un entorno existente
```
npm install
php artisan migrate
npm run build
```
Migraciones nuevas: `2026_12_22_000100` (permisos multimedia), `2026_12_22_000200` (límites de planes) y `2026_12_23_000100` (plan gratis único y alertas). Hacer un respaldo antes en producción.

### Pendientes conocidos
- Anular un pago no descuenta los días que sumó; al volver a `PAGADO` los suma otra vez.
- Eliminar una inscripción no hace nada: el parámetro de la ruta no coincide con el del controlador.
- Las notificaciones push no se han probado en un celular real (ver sección 9).
- Las pantallas nuevas no se han probado en un navegador; las pruebas automáticas cubren el servidor.

## 9. Notificaciones push

Al registrar un evento de un partido (`EventoPartidoService`) se envía un push a los dispositivos que siguen la liga, si su plan tiene `permite_notificaciones`. Eliminar un evento no avisa.

Requisitos:
1. Claves VAPID en `.env` (`php artisan webpush:vapid` las genera; no cambiarlas después, porque los suscritos dejarían de recibir).
2. `npm run build` después de poner las claves.
3. Un worker de colas activo: `php artisan queue:work`.
4. HTTPS, o `localhost` / `127.0.0.1` para probar en la computadora.

El portal de cada liga se puede instalar como aplicación (`/ligas/{slug}/manifest.webmanifest`, iconos en `public/images`). En iPhone solo llegan las notificaciones si está instalado en la pantalla de inicio (sin probar).
