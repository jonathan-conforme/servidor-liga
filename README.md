<!-- ══════════════════ CABECERA ══════════════════ -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,45:1D4ED8,100:10B981&height=200&section=header&text=Liga%20Manager&fontColor=ffffff&fontSize=50&fontAlignY=36&desc=Plataforma%20SaaS%20Multi-Tenant%20de%20Gesti%C3%B3n%20Deportiva&descSize=18&descAlignY=58&animation=fadeIn" alt="Liga Manager — Sistema de Gestión Deportiva" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-11%20%2F%2012-FF2D20?style=for-the-badge&logo=laravel&logoColor=white&labelColor=0F172A" alt="Laravel" />
  <img src="https://img.shields.io/badge/Inertia.js-2.3-9553E9?style=for-the-badge&logo=inertia&logoColor=white&labelColor=0F172A" alt="Inertia.js 2" />
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black&labelColor=0F172A" alt="React 18" />
  <img src="https://img.shields.io/badge/Material%20UI-9.1-007FFF?style=for-the-badge&logo=mui&logoColor=white&labelColor=0F172A" alt="Material UI 9" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-3.4%20%2F%204-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white&labelColor=0F172A" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vite-7.3-646CFF?style=for-the-badge&logo=vite&logoColor=white&labelColor=0F172A" alt="Vite 7" />
</p>

<h3 align="center">Administra torneos, jornadas, clubes, jugadores y tablas de posiciones desde una sola plataforma multi-liga.</h3>

<p align="center">
  Cada liga opera aislada bajo su propio <code>tenant_id</code>; el sistema combina la fluidez de una SPA con <b>Inertia.js + React</b>,<br />
  componentes de <b>Material UI</b> y una arquitectura desacoplada en <b>Laravel</b> basada en <i>FormRequests</i> y <i>Services</i>.
</p>

<br />

<!-- ══════════════════ 01 INICIO RÁPIDO ══════════════════ -->

## <img src="https://img.shields.io/badge/-01-10B981?style=flat-square&labelColor=0F172A" alt="" />&nbsp; Puesta en Marcha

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
      <img src="https://img.shields.io/badge/-Paso%202%20%C2%B7%20Base%20y%20Storage-1D4ED8?style=for-the-badge&logo=mysql&logoColor=white" alt="" /><br /><br />
      <code>php artisan migrate --seed</code><br />
      <code>php artisan storage:link</code><br /><br />
      <sub>Indispensable para servir escudos<br />desde <code>/storage/equipos/escudos</code></sub>
    </td>
    <td align="center" width="33%" valign="top">
      <img src="https://img.shields.io/badge/-Paso%203%20%C2%B7%20Arrancar-0F172A?style=for-the-badge&logo=vite&logoColor=white" alt="" /><br /><br />
      <code>composer run dev</code><br />
      <sub><i>o en dos terminales:</i></sub><br />
      <code>php artisan serve</code> · <code>npm run dev</code>
    </td>
  </tr>
</table>

<br />

---

<!-- ══════════════════ 02 ARQUITECTURA ══════════════════ -->

## <img src="https://img.shields.io/badge/-02-1D4ED8?style=flat-square&labelColor=0F172A" alt="" />&nbsp; Arquitectura y Estructura

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Backend por Capas (Laravel)</h3>
      <ul>
        <li><b>FormRequests:</b> Validación de entrada y reglas de unicidad compuestas por <code>tenant_id</code>.</li>
        <li><b>Controllers:</b> Orquestación HTTP delgada; delegan la lógica al servicio y retornan vistas Inertia o <code>back()</code>.</li>
        <li><b>Services:</b> Reglas de negocio, generación de <code>slug</code> y gestión de archivos en <code>Storage::disk('public')</code>.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>Frontend Reactivo (Inertia + MUI)</h3>
      <ul>
        <li><b>Inertia.js 2:</b> Navegación SPA sin API REST intermedia, usando <code>useForm</code> y <code>forceFormData: true</code>.</li>
        <li><b>Material UI 9 + Tailwind:</b> Modales (<code>Dialog</code>), tablas responsivas, paginación y avatares dinámicos.</li>
        <li><b>Portal Público:</b> Cada liga cuenta con su vista pública de equipos, calendario y posiciones.</li>
      </ul>
    </td>
  </tr>
</table>

<pre>
app/
├── Http/
│   ├── Controllers/Tenant/      Controladores del panel administrativo (EquipoController, etc.)
│   └── Requests/Tenant/         Validación y unicidad por tenant (StoreEquipoRequest, UpdateEquipoRequest)
├── Models/Tenant/               Modelos Eloquent con alcance multi-tenant
└── Services/Tenant/             Lógica de negocio y manejo de archivos (EquipoService)

resources/js/
├── Layouts/                     TenantLayout.jsx (barra lateral y navegación de la liga)
└── Pages/
    ├── Tenant/                  Panel administrativo (Categorías, Torneos, Equipos, Jornadas...)
    └── Public/                  Portal público de cada liga
</pre>

<br />

---

<!-- ══════════════════ 03 MÓDULOS Y ESQUEMA ══════════════════ -->

## <img src="https://img.shields.io/badge/-03-0F172A?style=flat-square&labelColor=10B981" alt="" />&nbsp; Módulos y Modelo de Datos

| Módulo | Ruta Base | Funcionalidades |
| :--- | :--- | :--- |
| **Categorías** | `tenant.categorias` | Divisiones y ramas de competencia por liga |
| **Torneos** | `tenant.torneos` | Creación de campeonatos, temporadas y configuración |
| **Equipos** | `tenant.equipos` | CRUD completo, subida de escudos (`public` disk), slugs únicos, presidente y DT |
| **Jugadores** | `tenant.jugadores` | Registro de plantilla, dorsales y vinculación a equipos |
| **Inscripciones** | `tenant.inscripciones` | Alta de clubes en torneos activos |
| **Jornadas y Partidos** | `tenant.jornadas` / `partidos` | Programación de encuentros, marcadores y actas |
| **Árbitros** | `tenant.arbitros` | Padrón arbitral y asignaciones por partido |
| **Tablas y Goleadores** | `tenant.tablas` / `goleadores` | Tabla de posiciones y ranking de goleo |

<br />

```mermaid
erDiagram
    tenants ||--o{ users : "administran"
    tenants ||--o{ categorias : "define"
    tenants ||--o{ torneos : "organiza"
    tenants ||--o{ equipos : "afilia"
    tenants ||--o{ arbitros : "registra"
    categorias ||--o{ torneos : "clasifica"
    equipos ||--o{ jugadores : "plantilla"
    torneos ||--o{ inscripciones : "recibe"
    equipos ||--o{ inscripciones : "participa"
    torneos ||--o{ jornadas : "divide"
    jornadas ||--o{ partidos : "programa"
    equipos ||--o{ partidos : "local / visitante"
    arbitros |o--o{ partidos : "dirige"