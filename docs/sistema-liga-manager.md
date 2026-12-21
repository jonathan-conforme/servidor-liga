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
