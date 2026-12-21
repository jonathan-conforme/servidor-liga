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

