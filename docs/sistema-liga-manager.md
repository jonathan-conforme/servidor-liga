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

## 2. Registro de liga con PIN y onboarding

Una persona crea su propia liga (autoservicio) y entra directo al asistente de primeros pasos. Hay dos caminos de entrada: **correo + PIN** y **Google**. Ambos terminan en `RegistroLigaService::aprovisionar()`, que crea el `Tenant`, el usuario `Administrador Liga` y la suscripción del **Plan Gratis**.

```mermaid
sequenceDiagram
    actor U as Persona
    participant R as RegistroLigaController
    participant P as RegistroLigaPinService
    participant M as Correo
    participant S as RegistroLigaService
    U->>R: POST /registro-liga (datos + contraseña)
    R->>R: guarda registros_liga_pendientes (password_hash)
    R->>P: emitir()
    P->>M: PIN de 6 dígitos
    R-->>U: GET /registro-liga/verificar
    U->>R: POST /registro-liga/verificar (PIN)
    R->>P: coincide()
    R->>S: aprovisionar() (tenant + usuario + suscripción)
    R-->>U: sesión iniciada, redirige a /tenant/onboarding
```

### PIN de verificación

| Aspecto | Valor |
| --- | --- |
| Formato | 6 dígitos (`random_int`), enviado por correo (`PinRegistroLigaMail`) |
| Almacenamiento | Solo un **HMAC-SHA256** con `APP_KEY` ligado al correo (`pin_hash`); nunca en claro ni en logs |
| Vigencia | 15 minutos (`RegistroLigaPinService::VIGENCIA_MINUTOS`) |
| Intentos | Máximo 5 por PIN; al agotarlos hay que pedir uno nuevo |
| Reenvío | Cada 60 segundos; un PIN nuevo reinicia intentos y vigencia |
| Límite de peticiones | `throttle:10,1` al registrar y verificar, `throttle:5,1` al reenviar |
| Un solo uso | Al verificar se marca `consumido_en` y se borra `pin_hash` |
| Comparación | `hash_equals` |

> [!NOTE]
> El `tenant_id` y el rol **nunca** vienen del formulario: los asigna `aprovisionar()`. La contraseña se guarda ya con hash en `registros_liga_pendientes.password_hash` y se reutiliza al crear el usuario.

**Rutas** (grupo `guest`): `registro-liga.create`, `registro-liga.store`, `registro-liga.pin`, `registro-liga.verificar`, `registro-liga.reenviar`.
**Archivos clave:** `app/Http/Controllers/Auth/RegistroLigaController.php`, `app/Services/RegistroLigaPinService.php`, `app/Mail/PinRegistroLigaMail.php`, `resources/views/emails/pin-registro-liga.blade.php`, `app/Models/RegistroLigaPendiente.php`.
**Migración:** `2026_12_19_220100_add_pin_to_registros_liga_pendientes_table` (reemplaza `token_hash` por `pin_hash`, `intentos`, `nombre_liga` y `pin_enviado_en`).

> [!IMPORTANT]
> Este flujo es **autoservicio para crear una liga**. No es el registro por invitación (token o PIN de una liga existente para operadores, editores y dirigentes) de la hoja de ruta, que sigue pendiente.

### Asistente de primeros pasos (`/tenant/onboarding`)

Estado guardado en `tenants.onboarding_estado` (json) y `tenants.onboarding_completado_at`. Claves: `liga_creada`, `torneo_creado`, `categoria_creada`, `equipos_creados`.

| Paso | Contenido |
| :-: | --- |
| 1 | Bienvenida |
| 2 | Tu liga: nombre, provincia, teléfono, logo y **color de la página pública** |
| 3 | **Primer torneo y primera categoría** (se crean juntos) |
| 4 | Equipos (acceso al módulo) |
| 5 | Cierre y paso al panel |

`POST /tenant/onboarding/torneo-categoria` (`tenant.onboarding.torneo-categoria`):
- Valida con `StoreTorneoCategoriaOnboardingRequest`, que reutiliza `ValidaFormatoTorneo` y exige nombres únicos **por liga**.
- Crea el torneo con `TorneoService` y la categoría con `CategoriaService`, todo en una transacción.
- Exige los permisos `torneos.editar` y `categorias.editar`.
- El paso se puede omitir.

---

## 3. Marca de la liga: color de la página pública

- Columna `tenants.color_principal` (`#RRGGBB`, por defecto `#4f46e5`). Migración `2026_12_19_220000_add_color_principal_to_tenants_table`.
- Se edita en el onboarding (paso 2) y en **Configuración**. `ConfiguracionController` valida `#abc` o `#aabbcc` y lo normaliza con `Tenant::normalizarColor()`.
- `PortalLigaController` lo entrega en `tenant.color_principal` y en cada elemento de `ligas`.
- Lo usan `PublicLayout` (borde del encabezado, logo y botón), el hero del diseño clásico y el acento completo del diseño App.

---

## 4. Portal público (`/ligas/{slug}`)

Dos diseños seleccionables con un toggle **App / Clásico** (visible en ambos). La preferencia se guarda en `localStorage` con la clave `portal_publico_diseno` y por defecto se muestra **App**. Los dos diseños leen **los mismos props**, así que no hay lógica duplicada en el servidor.

| Archivo | Rol |
| --- | --- |
| `Pages/Public/LigaPortal.jsx` | Estado, tiempo real (Echo), modales y elección del diseño |
| `Pages/Public/Partials/PortalDisenoApp.jsx` | Diseño App (oscuro, mobile-first) |
| `Pages/Public/Partials/ToggleDiseno.jsx` | Toggle y hook `useDisenoPortal()` |
| `Layouts/PublicLayout.jsx` | Acepta `tema="oscuro"` |

**Diseño App, de arriba hacia abajo:**
1. **Ligas:** carrusel con las ligas activas (`ligas`, compartido con el directorio y cacheado en `portal_ligas_directorio`). La liga del enlace va **primera y resaltada**.
2. **Partidos en vivo y próximos:** carrusel con scroll horizontal; si no hay ninguno, muestra los últimos resultados.
3. **Noticias recientes:** nota principal y lista.
4. **Campeonato:** selector de torneo y categoría, y pestañas Detalles, Partidos (por jornada, fecha o equipo), Posiciones (todos, local o visitante, con la forma de los últimos 5 partidos), Goleadores, Play-offs, Noticias, Galería, Fichajes y Honor.

> [!NOTE]
> Las pestañas Noticias, Galería, Fichajes, Honor y Play-offs reutilizan los componentes del diseño clásico dentro de un panel claro. La tabla local/visitante se calcula en el navegador con los partidos de fase regular, sin los desempates del torneo.

---

## 5. Correo y entorno

El PIN se envía por correo, así que `MAIL_*` debe estar configurado (ver `.env.example`). En desarrollo, `MAIL_MAILER=log` deja el PIN en `storage/logs/laravel.log`.

## 6. Pruebas de esta parte

| Archivo | Cubre |
| --- | --- |
| `tests/Feature/RegistroLigaPinTest.php` | Envío del PIN sin guardarlo en claro, creación de la liga, contraseña conservada, intentos, vencimiento, reenvío y color de la página pública |
| `tests/Feature/RegistroLigaGoogleOnboardingTest.php` | Onboarding con Google y paso de torneo y categoría |
| `tests/Feature/PortalPublicoLigasTest.php` | Lista de ligas activas en el portal y bloqueo de ligas inactivas |

`tests/TestCase.php` llama a `withoutVite()` para que las pruebas de pantallas no dependan del build de assets.
