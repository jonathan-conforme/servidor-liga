<!-- ══════════════════ CABECERA ══════════════════ -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,45:1D4ED8,100:10B981&height=200&section=header&text=Liga%20Manager&fontColor=ffffff&fontSize=50&fontAlignY=36&desc=Plataforma%20SaaS%20multi-liga%20de%20gesti%C3%B3n%20deportiva&descSize=18&descAlignY=58&animation=fadeIn" alt="Liga Manager — gestión deportiva multi-liga" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-12-FF2D20?style=for-the-badge&logo=laravel&logoColor=white&labelColor=0F172A" alt="Laravel 12" />
  <img src="https://img.shields.io/badge/Inertia.js-2-9553E9?style=for-the-badge&logo=inertia&logoColor=white&labelColor=0F172A" alt="Inertia.js 2" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black&labelColor=0F172A" alt="React 18" />
  <img src="https://img.shields.io/badge/Material%20UI-9-007FFF?style=for-the-badge&logo=mui&logoColor=white&labelColor=0F172A" alt="Material UI" />
  <img src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white&labelColor=0F172A" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white&labelColor=0F172A" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Reverb-tiempo%20real-FF2D20?style=for-the-badge&logo=laravel&logoColor=white&labelColor=0F172A" alt="Laravel Reverb" />
  <img src="https://img.shields.io/badge/Web%20Push-notificaciones-10B981?style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=0F172A" alt="Web Push" />
</p>

<p align="center">
  <a href="#-puesta-en-marcha"><img src="https://img.shields.io/badge/%F0%9F%9A%80%20Instalar-10B981?style=for-the-badge&labelColor=0F172A" alt="Instalar" /></a>
  <a href="#-roles-y-permisos"><img src="https://img.shields.io/badge/%F0%9F%91%A5%20Roles-1D4ED8?style=for-the-badge&labelColor=0F172A" alt="Roles" /></a>
  <a href="#-estado-y-hoja-de-ruta"><img src="https://img.shields.io/badge/%F0%9F%97%BA%20Hoja%20de%20ruta-0F172A?style=for-the-badge&labelColor=10B981" alt="Hoja de ruta" /></a>
  <a href="https://github.com/jonathan-conforme/servidor-liga/issues"><img src="https://img.shields.io/badge/%F0%9F%97%82%20Issues-334155?style=for-the-badge&logo=github&logoColor=white&labelColor=0F172A" alt="Issues" /></a>
</p>

---

<h3 align="center">Administra torneos, clubes, jugadores, partidos en vivo y tablas de posiciones desde una sola plataforma.</h3>

<p align="center">
  Cada liga opera aislada bajo su propio <code>tenant_id</code> y tiene un <b>portal público</b> para los aficionados,<br />
  con marcador en vivo y notificaciones push. Todo con <b>Inertia + React</b> sobre una arquitectura por capas en <b>Laravel</b>.
</p>

<br />

<!-- ══════════════════ TRES PÚBLICOS ══════════════════ -->
<table align="center">
  <tr>
    <td align="center" width="33%" valign="top">
      <img src="https://img.shields.io/badge/-Super%20Admin-0F172A?style=for-the-badge&logo=shield&logoColor=white" alt="" /><br /><br />
      <b>Dueño de la plataforma</b><br />
      Ligas · planes · suscripciones · pagos<br /><br />
      <sub>Controla qué liga está activa<br />y cuántos usuarios puede tener</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <img src="https://img.shields.io/badge/-Liga-1D4ED8?style=for-the-badge&logo=trophy&logoColor=white" alt="" /><br /><br />
      <b>Equipo de la liga</b><br />
      Torneos · equipos · partidos · en vivo<br /><br />
      <sub>Administrador, editores y operadores<br />con permisos por módulo</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <img src="https://img.shields.io/badge/-Aficionados-10B981?style=for-the-badge&logo=soccer&logoColor=white" alt="" /><br /><br />
      <b>Portal público</b><br />
      Posiciones · resultados · noticias<br /><br />
      <sub>Sin registro; pueden activar<br />notificaciones de su liga</sub>
    </td>
  </tr>
</table>

<br />

---

<!-- ══════════════════ 01 INICIO ══════════════════ -->

## <img src="https://img.shields.io/badge/-01-10B981?style=flat-square&labelColor=0F172A" alt="" />&nbsp; Puesta en marcha

**Requisitos:** PHP 8.2+ (con `gd`, `mbstring`, `openssl`, `fileinfo` y el driver de tu base de datos) · Composer 2 · Node.js 18+ y npm.

<table align="center">
  <tr>
    <td align="center" width="33%" valign="top">
      <img src="https://img.shields.io/badge/-Paso%201%20%C2%B7%20Instalar-10B981?style=for-the-badge&logo=composer&logoColor=white" alt="" /><br /><br />
      <code>composer install</code><br />
      <code>npm install</code><br />
      <code>cp .env.example .env</code><br />
      <code>php artisan key:generate</code>
    </td>
    <td align="center" width="33%" valign="top">
      <img src="https://img.shields.io/badge/-Paso%202%20%C2%B7%20Base%20y%20archivos-1D4ED8?style=for-the-badge&logo=sqlite&logoColor=white" alt="" /><br /><br />
      <code>php artisan migrate --seed</code><br />
      <code>php artisan storage:link</code><br /><br />
      <sub>El enlace de storage sirve escudos,<br />logos y fotos desde <code>/storage</code></sub>
    </td>
    <td align="center" width="33%" valign="top">
      <img src="https://img.shields.io/badge/-Paso%203%20%C2%B7%20Arrancar-0F172A?style=for-the-badge&logo=vite&logoColor=white" alt="" /><br /><br />
      <code>composer run dev</code><br />
      <sub>Levanta servidor, cola, logs y Vite.<br /><i>O por separado:</i></sub><br />
      <code>php artisan serve</code> · <code>npm run dev</code>
    </td>
  </tr>
</table>

> [!CAUTION]
> `migrate --seed` crea un **Super Admin de desarrollo** y datos de prueba. **No ejecutes los seeders en producción** y cambia esa contraseña de inmediato si lo haces. Mira `database/seeders/SuperAdminSeeder.php`.

### Variables de entorno

`.env.example` usa SQLite por defecto. Para las funciones de tiempo real y notificaciones necesitas además:

```env
# Tiempo real (Laravel Reverb)
BROADCAST_CONNECTION=reverb
REVERB_APP_ID=...
REVERB_APP_KEY=...
REVERB_APP_SECRET=...
REVERB_HOST=localhost
REVERB_PORT=8080
REVERB_SCHEME=http

# Notificaciones push (genera las claves con: php artisan webpush:vapid)
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:tu-correo@ejemplo.com
VITE_VAPID_PUBLIC_KEY="${VAPID_PUBLIC_KEY}"

# Correo (el registro de liga envía un PIN de 6 dígitos)
MAIL_MAILER=smtp        # en desarrollo puedes usar "log" y leer el PIN en storage/logs/laravel.log
MAIL_HOST=
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM_ADDRESS="no-responder@tu-dominio.com"
```

> [!NOTE]
> Las notificaciones push requieren **HTTPS** (o `localhost`) y un **worker de colas** activo (`php artisan queue:work`; `composer run dev` ya lo levanta).

<br />

---

<!-- ══════════════════ 02 ARQUITECTURA ══════════════════ -->

## <img src="https://img.shields.io/badge/-02-1D4ED8?style=flat-square&labelColor=0F172A" alt="" />&nbsp; Arquitectura

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>Backend por capas (Laravel)</h4>
      <ul>
        <li><b>FormRequest:</b> valida la entrada, con unicidad compuesta por <code>tenant_id</code>.</li>
        <li><b>Controller:</b> orquestación HTTP delgada; delega al servicio y responde con Inertia o <code>back()</code>.</li>
        <li><b>Service:</b> reglas de negocio, <code>slug</code>, transacciones y archivos en <code>Storage::disk('public')</code>.</li>
        <li><b>Model:</b> relaciones y <code>$casts</code>; el trait <code>BelongsToTenant</code> aplica el <code>TenantScope</code>.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>Frontend reactivo (Inertia + MUI)</h4>
      <ul>
        <li><b>Inertia 2:</b> navegación SPA sin API REST intermedia (<code>useForm</code>, <code>forceFormData</code>).</li>
        <li><b>Material UI + Tailwind:</b> modales, tablas paginadas del servidor y avatares.</li>
        <li><b>Tiempo real:</b> Laravel Reverb + Echo para el marcador en vivo.</li>
        <li><b>Web Push:</b> service worker en <code>public/sw.js</code> y suscripción por liga.</li>
      </ul>
    </td>
  </tr>
</table>

```
app/
├── Events/                      EventoPartidoEnVivo (broadcast)
├── Http/
│   ├── Controllers/
│   │   ├── SuperAdmin/          Tenants · Planes · Suscripciones · Pagos
│   │   ├── Tenant/              Panel de cada liga
│   │   └── Publico/             Portal público y suscripción push
│   ├── Middleware/              CheckTenantSubscription · EnsureUserIsActive · IsSuperAdmin
│   └── Requests/                Validación por módulo
├── Models/{SuperAdmin,Tenant}/  Eloquent
├── Notifications/               EventoLigaPush (Web Push)
├── Scopes/TenantScope.php       Aislamiento por liga
├── Services/{SuperAdmin,Tenant}/ Lógica de negocio (fixture, playoffs, tablas, en vivo…)
└── Traits/BelongsToTenant.php
config/permisos.php              Permisos por módulo y por rol
public/sw.js                     Service worker de notificaciones
resources/js/
├── Layouts/                     AdminLayout · TenantLayout · PublicLayout
└── Pages/{SuperAdmin,Tenant,Public}/
docs/sistema-liga-manager.md     Documentación técnica
```

<br />

---

<!-- ══════════════════ 03 MÓDULOS ══════════════════ -->

## <img src="https://img.shields.io/badge/-03-0F172A?style=flat-square&labelColor=10B981" alt="" />&nbsp; Módulos

| Área | Módulo | Qué hace |
| :-: | :--- | :--- |
| 🏛️ | **Ligas (tenants)** | Alta de ligas, datos de contacto, logo y estado activo. |
| 💳 | **Planes, suscripciones y pagos** | Límite de usuarios por plan, vigencia y aprobación de pagos. |
| 🗂️ | **Categorías** | Divisiones y ramas de competencia. |
| 🛡️ | **Equipos** | Escudo, presidente, director técnico y slug único por liga. |
| 🏃 | **Jugadores** | Plantillas, dorsales y posición. |
| 🏆 | **Torneos** | Liga o fase de grupos con playoffs; clasificados por grupo. |
| 📝 | **Inscripciones** | Alta de equipos en torneos, roster y sorteo de grupos. |
| 📅 | **Jornadas y partidos** | Generación de fixture y playoffs, fecha, cancha y marcador. |
| 🟨 | **Árbitros** | Padrón y asignación por partido. |
| ⏱️ | **Partido en vivo** | Eventos (gol, tarjetas, cambios, penales), reloj y cierre automático por inactividad. |
| 📊 | **Tablas y goleadores** | Posiciones por grupo y ranking de goleo. |
| 📰 | **Noticias, galerías y patrocinadores** | Contenido del portal, por liga y por torneo. |
| 🔁 | **Transferencias y campeones** | Fichajes aprobados y cuadro de honor. |
| 👥 | **Usuarios de la liga** | Operadores y editores con permisos por módulo, limitados por el plan. |
| 🌐 | **Portal público** | `/ligas` y `/ligas/{slug}` con resultados, tablas y notificaciones. |

<br />

```mermaid
erDiagram
    tenants ||--o{ users : "tiene"
    tenants ||--o{ suscripcions : "contrata"
    plans ||--o{ suscripcions : "define"
    tenants ||--o{ categorias : "define"
    tenants ||--o{ torneos : "organiza"
    tenants ||--o{ equipos : "afilia"
    tenants ||--o{ arbitros : "registra"
    torneos ||--o{ equipo_torneo : "inscribe"
    equipos ||--o{ equipo_torneo : "participa"
    equipo_torneo ||--o{ equipo_torneo_jugador : "roster"
    equipos ||--o{ jugadores : "plantilla"
    torneos ||--o{ jornadas : "divide"
    jornadas ||--o{ partidos : "programa"
    partidos ||--o{ eventos_partido : "registra"
    partidos ||--o{ partido_arbitro : "dirigen"
    tenants ||--o{ noticias : "publica"
    tenants ||--o{ galerias : "crea"
    tenants ||--o{ transferencias : "registra"
    tenants ||--o{ campeones : "corona"
    push_dispositivos ||--o{ push_dispositivo_liga : "sigue"
    tenants ||--o{ push_dispositivo_liga : "es seguida por"
```

<br />

---

<!-- ══════════════════ 04 ROLES ══════════════════ -->

## <img src="https://img.shields.io/badge/-04-1D4ED8?style=flat-square&labelColor=0F172A" alt="" />&nbsp; Roles y permisos

Roles con [spatie/laravel-permission](https://github.com/spatie/laravel-permission); permisos por módulo en `config/permisos.php` (acciones `ver`, `editar`, y las propias de cada módulo).

| Rol | Alcance | Notas |
| --- | --- | --- |
| **Super Admin** | Toda la plataforma | Gestiona ligas, planes, suscripciones y pagos. |
| **Administrador Liga** | Su liga completa | Recibe todos los permisos y gestiona los usuarios de su liga. |
| **Editor** | Su liga, según permisos | Por defecto solo ve partidos. |
| **Operador** | Su liga, según permisos | Por defecto ve partidos y usa el panel en vivo. |
| **Dirigente** | Su equipo | 🚧 En desarrollo (ver hoja de ruta). |

El aislamiento entre ligas lo aplica `TenantScope` sobre los modelos con `BelongsToTenant`. El portal público consulta explícitamente por `tenant_id`.

<br />

---

<!-- ══════════════════ 05 NOTIFICACIONES ══════════════════ -->

## <img src="https://img.shields.io/badge/-05-10B981?style=flat-square&labelColor=0F172A" alt="" />&nbsp; Tiempo real y notificaciones

```mermaid
flowchart LR
    A([Operador registra un evento]) --> B[EventoPartidoService]
    B --> C[(Base de datos)]
    B --> D[EventoPartidoEnVivo<br/>Reverb + Echo]
    D --> E([Marcador en vivo<br/>en el portal])
    B -.-> F[EventoLigaPush<br/>cola + Web Push]
    F -.-> G([Notificación en el<br/>celular del aficionado])
```

- **Marcador en vivo:** el evento se transmite por Reverb y el portal se actualiza sin recargar.
- **Notificaciones push:** el aficionado activa las notificaciones desde el portal de su liga (`/ligas/{slug}`); su dispositivo queda ligado a esa liga. El servidor solo acepta *endpoints* de servicios push conocidos (Google, Mozilla, Microsoft y Apple) y limita las peticiones.
- 🚧 **Pendiente:** conectar el envío (`EventoLigaPush::enviarALiga`) al registro de eventos del partido. Ver la hoja de ruta.

<br />

---

<!-- ══════════════════ 06 COMANDOS ══════════════════ -->

## <img src="https://img.shields.io/badge/-06-0F172A?style=flat-square&labelColor=10B981" alt="" />&nbsp; Comandos útiles

| Quiero… | Comando |
| --- | --- |
| Servidor, cola, logs y Vite a la vez | `composer run dev` |
| Reiniciar la base con datos de prueba | `php artisan migrate:fresh --seed` |
| Ver rutas de las ligas | `php artisan route:list --name=tenant` |
| Vencer suscripciones manualmente | `php artisan suscripciones:verificar` |
| Probar el programador de tareas | `php artisan schedule:work` |
| Pruebas | `composer test` |
| Estilo de código | `./vendor/bin/pint` |
| Compilar para producción | `npm run build` |
| Limpiar cachés | `php artisan optimize:clear` |

En producción necesitas además un proceso para la cola (`queue:work`), otro para Reverb (`reverb:start`) y un *cron* que ejecute `php artisan schedule:run` cada minuto.

<br />

---

<!-- ══════════════════ 07 ESTADO ══════════════════ -->

## <img src="https://img.shields.io/badge/-07-1D4ED8?style=flat-square&labelColor=0F172A" alt="" />&nbsp; Estado y hoja de ruta

| Estado | Funcionalidad |
| :-: | --- |
| ✅ | Multi-liga con planes, suscripciones y pagos |
| ✅ | Torneos con grupos y playoffs, fixture automático |
| ✅ | Panel en vivo con eventos y marcador en tiempo real |
| ✅ | Portal público con noticias, galerías, patrocinadores y campeones |
| ✅ | Usuarios por liga con permisos y cupo según el plan |
| 🟡 | Notificaciones push: suscripción lista, **falta el envío al registrar eventos** |
| 🟡 | Rol Dirigente: definido, sin portal propio |
| ⬜ | Registro de usuarios por **correo, token o PIN** (invitaciones) |
| ✅ | **Registro de liga por correo con PIN** de 6 dígitos (o con Google) → ver [`docs/sistema-liga-manager.md`](docs/sistema-liga-manager.md) |
| 🟡 | **Asistente de primeros pasos**: liga, primer torneo y categoría listos; faltan alta rápida de equipos, invitar al equipo de trabajo, difusión con QR y la lista de verificación del panel |
| ✅ | Color de la página pública y **portal con diseño App / Clásico** (toggle) |
| ⬜ | **Tutoriales guiados** con Driver.js en cada módulo |
| ⬜ | Permisos para noticias, galerías, patrocinadores, transferencias y campeones |
| ⬜ | Bloqueo en el servidor cuando la suscripción vence |
| ⬜ | Pruebas de aislamiento entre ligas, permisos y notificaciones |

<br />

---

## <img src="https://img.shields.io/badge/-08-0F172A?style=flat-square&labelColor=10B981" alt="" />&nbsp; Seguridad

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>🔒 Antes de producción</h4>
      <ul>
        <li><code>APP_ENV=production</code>, <code>APP_DEBUG=false</code> y <b>HTTPS</b>.</li>
        <li>No ejecutes los seeders de prueba; crea tu Super Admin con una contraseña propia.</li>
        <li>Guarda las claves VAPID y <code>APP_KEY</code> en un lugar seguro; si cambian, los dispositivos suscritos dejan de funcionar.</li>
        <li>Respalda la base de datos y <code>storage/app/public</code>.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>🚫 Nunca subas al repositorio</h4>
      <ul>
        <li><code>.env</code> ni claves VAPID o de Reverb</li>
        <li>Bases de datos locales (<code>*.sqlite</code>)</li>
        <li>Archivos de configuración personal del editor</li>
        <li>Contraseñas de cuentas reales</li>
      </ul>
    </td>
  </tr>
</table>

<br />

<p align="center">
  <sub>Más detalle técnico en <a href="docs/sistema-liga-manager.md">docs/sistema-liga-manager.md</a> · Construido sobre <a href="https://laravel.com">Laravel</a> (licencia MIT)</sub>
</p>

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,45:1D4ED8,100:10B981&height=90&section=footer" alt="" />
</p>
