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