<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,45:1D4ED8,100:10B981&height=150&section=header&text=Prompt%20de%20mejoras&fontColor=ffffff&fontSize=38&fontAlignY=38&desc=servidor-liga%20%C2%B7%20registro%20por%20correo%2C%20token%20o%20PIN%20%C2%B7%20wizard%20%C2%B7%20Driver.js&descSize=15&descAlignY=60&animation=fadeIn" alt="Prompt de mejoras" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/%F0%9F%94%B4%20Cr%C3%ADticas-9-EF4444?style=for-the-badge&labelColor=0F172A" alt="Críticas" />
  <img src="https://img.shields.io/badge/%F0%9F%94%91%20Registro-9-1D4ED8?style=for-the-badge&labelColor=0F172A" alt="Registro" />
  <img src="https://img.shields.io/badge/%F0%9F%A7%99%20Wizard-5-10B981?style=for-the-badge&labelColor=0F172A" alt="Wizard" />
  <img src="https://img.shields.io/badge/%F0%9F%A7%AD%20Driver.js-4-FACC15?style=for-the-badge&labelColor=0F172A" alt="Driver.js" />
  <img src="https://img.shields.io/badge/%F0%9F%94%94%20Push-4-8B5CF6?style=for-the-badge&labelColor=0F172A" alt="Push" />
  <img src="https://img.shields.io/badge/%E2%9C%85%20Calidad-4-64748B?style=for-the-badge&labelColor=0F172A" alt="Calidad" />
</p>

> [!TIP]
> **Cómo usarlo:** copia todo lo que está debajo de la línea y pégalo en Claude Code con el repositorio abierto en la rama `feature/notificaciones-push`. Pídele que avance bloque por bloque. El `README-ServidorLiga.md` entregado reemplaza al `README.md` actual.

---

Eres un ingeniero senior de Laravel 12, Inertia 2, React 18 y Material UI 9. Trabaja sobre el repositorio **servidor-liga** (Liga Manager), un SaaS multi-liga con aislamiento por `tenant_id`. Respeta la arquitectura existente: `FormRequest` → `Controller` delgado → `Service` → `Model`; código de dominio en español; imágenes en `Storage::disk('public')`; vistas en `resources/js/Pages/` con `TenantLayout`.

Objetivos de esta fase:
1. Corregir las anomalías detectadas en la revisión.
2. Permitir que los usuarios se **registren con correo, con token o con PIN** (invitaciones por liga).
3. Agregar un **wizard de primeros pasos** y **tutoriales con Driver.js** para que el sistema se explique solo.
4. Terminar las notificaciones push.

## Reglas de trabajo

- Antes de cambiar código, lee los archivos relevantes y haz un plan corto.
- Cambios pequeños, un commit por tarea (`feat:`, `fix:`, `docs:`, `test:`), con mensajes claros.
- Después de cada tarea ejecuta `composer test` y `./vendor/bin/pint`; si tocas el frontend, `npm run build`.
- **Reutiliza los servicios y FormRequests existentes.** El wizard y las invitaciones no deben duplicar reglas de negocio.
- El `tenant_id` y el rol **nunca** vienen del formulario; se deducen de la sesión o de la invitación.
- Migraciones reversibles y que no pierdan datos existentes.
- Todo texto de interfaz y mensajes de error en español.
- Nunca guardes tokens ni PIN en texto plano; nunca los registres en logs.

## Tareas, en este orden

### 1. Correcciones críticas

1. **Comando de suscripciones roto.** `app/Console/Commands/VerificarSuscripcionesVencidas.php` importa `App\Models\Suscripcion`, que no existe (la real es `App\Models\SuperAdmin\Suscripcion`). El comando programado a las 00:01 falla y las suscripciones nunca vencen. Corrige el `use`, agrega una prueba del comando y verifica que `schedule:list` lo muestre.
2. **`TenantScope` falla abierto.** Si un usuario que no es Super Admin tiene `tenant_id` nulo, el scope no filtra nada y vería datos de todas las ligas. Haz que falle cerrado (`whereRaw('1 = 0')`) para ese caso. Revisa también los *jobs*, comandos y *listeners* que corren sin usuario autenticado y confirma que filtran por `tenant_id` explícito.
3. **Módulos nuevos sin permisos.** Las rutas de `campeones`, `noticias`, `galerias`, `fotos`, `patrocinadores` y `transferencias` solo exigen rol, sin `permission:`. Cualquier Editor u Operador puede crear y borrar. Agrega estos módulos a `config/permisos.php` con acciones `ver` y `editar`, crea los permisos en `PermisoSeeder`, protege las rutas (separando lectura y escritura como en los demás módulos) y deja los permisos por defecto de cada rol. Incluye una migración o comando que sincronice los permisos en bases existentes.
4. **La suscripción vencida solo se bloquea en el navegador.** `CheckTenantSubscription` únicamente comparte una bandera con Inertia; las peticiones de escritura siguen funcionando. Haz que el servidor bloquee las operaciones de escritura (POST, PUT, PATCH, DELETE) de las ligas sin suscripción activa, dejando lectura y la página de renovación disponibles. Cachea la consulta por pocos minutos en vez de ejecutarla en cada petición, e invalida el caché al cambiar la suscripción.
5. **Super Admin con contraseña fija en el seeder.** El README manda a ejecutar `migrate --seed`, que crea un Super Admin con contraseña conocida. Cambia el seeder para leer correo y contraseña de variables de entorno o crea un comando `php artisan superadmin:crear`. Los datos de prueba (`DatosPruebaTenantSeeder`) solo deben correr en `local`.
6. **Registro abierto que crea usuarios huérfanos.** `/register` crea usuarios sin liga ni rol, que luego reciben 403 en `DashboardController`. Desactívalo ahora (responder 404 o quitar las rutas) hasta completar el bloque 2. Además, unifica los nombres de rol: el código usa `Delegado` y `Dirigente`, y la ruta `portal.dashboard` que ambos referencian **no existe**, así que el dashboard fallaría para ese rol.
7. **Rutas duplicadas en `routes/web.php`.** `suscripciones` y `pagos` se registran varias veces como recurso (y también `suscripcion`), lo que duplica nombres y rutas. Deja una sola definición por recurso con `->only([...])` y verifica con `php artisan route:list`.
8. **Configuración de entorno.** `.env.example` es el de Laravel por defecto: sin claves VAPID, sin variables de Reverb, `BROADCAST_CONNECTION=log`, `APP_LOCALE=en` y `APP_DEBUG=true`. Documenta todas las variables necesarias (ver README), pon `APP_LOCALE=es` y `APP_TIMEZONE=America/Guayaquil`. Quita `.devdbrc` del repositorio (tiene una ruta local de Windows) y agrégalo al `.gitignore`.
9. **Cédula sin validar.** Existe `app/Rules/CedulaEcuadorRule.php`, pero `StoreUsuarioRequest` y `UpdateUsuarioRequest` solo validan texto de hasta 20 caracteres. Aplica la regla donde se pida cédula y evita que la contraseña de un usuario la defina el administrador de la liga: debe pasar a ser el propio usuario quien la crea (ver bloque 2).

### 2. Registro por correo, token o PIN

El registro será **solo por invitación de una liga**. El usuario nunca elige su rol ni su liga.

10. **Tabla `invitaciones`.** Campos: `tenant_id`, `rol` (`Operador`, `Editor` o `Dirigente`), `equipo_id` (nullable, obligatorio para `Dirigente`), `metodo` (`correo`, `token` o `pin`), `email` (nullable, obligatorio para `correo`), `token_hash` (nullable), `pin_hash` y `pin_busqueda` (nullables; la segunda es un HMAC con `APP_KEY` de `tenant_id|pin` para poder buscar sin guardar el PIN), `permisos` (json nullable), `expira_en`, `max_usos` (por defecto 1), `usos`, `creada_por`, `revocada_en`, timestamps. Modelo `Invitacion` con `BelongsToTenant` y *scopes* `vigentes()` y `deLaLiga()`.
11. **`InvitacionService`.** Métodos `crear`, `validar`, `consumir` y `revocar`.
    - Genera tokens de al menos 32 bytes aleatorios y PIN de 6 a 8 dígitos con `random_int`; guarda solo hashes y devuelve el valor en claro **una única vez**.
    - `consumir` corre en transacción con `lockForUpdate` para que dos personas no usen el último cupo a la vez.
    - Antes de consumir, verifica el cupo de usuarios del plan (`UsuarioService`). Decide y documenta si los Dirigentes cuentan en `limite_usuarios`.
    - Asigna `tenant_id` y rol desde la invitación y vincula al equipo cuando sea Dirigente.
12. **Método correo.** El administrador escribe un correo y un rol; se envía un correo (en cola) con un enlace firmado y de un solo uso `/unirse/{token}`. En la pantalla de registro el correo aparece fijo; el invitado completa nombre, cédula (con `CedulaEcuadorRule`), teléfono y su propia contraseña. Como el enlace llegó a ese correo, marca `email_verified_at`.
13. **Método token (enlace o QR).** Enlace genérico `/unirse/{token}` con `max_usos` configurable y caducidad, útil para compartir por WhatsApp o imprimir como QR. El usuario escribe su propio correo y la cuenta queda **inactiva hasta verificar ese correo** (implementa `MustVerifyEmail` o un flujo equivalente).
14. **Método PIN.** Página `/unirse` con dos campos: código de la liga (el `slug`) y PIN. Es el método para dictar por teléfono o escribir en el celular.
    - Limita con `RateLimiter` por IP y por liga (por ejemplo, 5 intentos cada 15 minutos) y bloquea temporalmente tras repetidos fallos.
    - PIN de corta vida (24 a 72 horas) y uso limitado.
    - Mismo formulario final y misma verificación de correo que el token.
    - Mensajes genéricos: no reveles si una liga o un correo existen.
15. **Solicitud de acceso con correo desde el portal.** Opción configurable por liga (`registro_modo`: `solo_invitacion` por defecto o `solicitud`). En `solicitud`, una persona deja nombre, correo, cédula y rol deseado desde `/ligas/{slug}`; queda **pendiente** y el administrador la aprueba o rechaza desde el panel. Al aprobar, se le envía una invitación por correo. Aplica límites de peticiones y un campo trampa (*honeypot*).
16. **Pantalla de administración.** Nueva página `Tenant/Invitaciones/Index.jsx` (solo `Administrador Liga`): crear invitación eligiendo método, rol, equipo, caducidad y número de usos; mostrar el token, el enlace con QR o el PIN **una sola vez** en un diálogo con botón de copiar; listar las vigentes con usos y vencimiento; revocar, reenviar el correo y ver las solicitudes pendientes. Marca los elementos con `data-tour` para el bloque 4.
17. **Rol Dirigente y su portal.** Relación `equipo_user` (un dirigente puede llevar uno o más equipos). Crea la ruta y la vista `portal.dashboard`: su equipo, plantilla, inscripciones, próximos partidos y alta o edición de **sus** jugadores mediante una *Policy* que impida tocar otros equipos. Agrega el módulo a `config/permisos.php`.
18. **Seguridad y pruebas del registro.** Comparar con `hash_equals`; token y PIN de un solo uso real; invitaciones vencidas o revocadas rechazadas; ninguna ruta acepta `rol`, `tenant_id` o `equipo_id` del cliente; registro de auditoría (`invitacion_eventos`: creada, usada, revocada, intento fallido, IP). Pruebas: reutilizar un token, caducidad, fuerza bruta de PIN, exceder el cupo del plan, concurrencia en el último cupo y que un usuario no vea invitaciones de otra liga.

### 3. Wizard de primeros pasos

19. **Estado del onboarding.** Agrega `onboarding_estado` (json) y `onboarding_completado_at` a `tenants`. Endpoint `POST /tenant/onboarding/{paso}` que guarda el avance de forma idempotente. Tras el primer ingreso de un `Administrador Liga` con el onboarding incompleto, redirige a `/tenant/bienvenida` (con opción de omitir y de retomar después desde el menú).
20. **Asistente en React.** Página `Tenant/Onboarding/Index.jsx` con el `Stepper` de MUI y estos pasos; cada uno usa los `FormRequest` y `Service` existentes:
    1. **Tu liga:** logo, contacto y ubicación.
    2. **Primera categoría.**
    3. **Primer torneo:** formato (liga o grupos con playoffs) con las validaciones existentes.
    4. **Equipos:** alta rápida de varios equipos, con carga opcional por CSV.
    5. **Invitar al equipo de trabajo:** reutiliza el bloque 2 (operadores, editores, dirigentes) y muestra el PIN o QR.
    6. **Difundir:** enlace público de la liga con QR y guía para que los aficionados activen las notificaciones.
    7. **Resumen** con los pasos hechos y los pendientes.
21. **Lista de verificación persistente.** En `Tenant/Dashboard.jsx`, una tarjeta «Primeros pasos» con porcentaje de avance, calculada con datos reales (hay categorías, torneo, al menos 2 equipos, jugadores, fixture generado, enlace compartido). Cada punto lleva un botón que lleva a la pantalla correspondiente. Se oculta al completarse.
22. **Estados vacíos útiles.** Cada `Index.jsx` de módulo (categorías, equipos, jugadores, torneos, inscripciones, partidos, árbitros, noticias…) muestra, cuando no hay datos, una explicación corta y el botón principal de creación.
23. **Wizard del dirigente.** Tras unirse, un asistente de 3 pasos: confirmar datos del equipo, cargar plantilla y revisar sus inscripciones. Reutiliza los componentes del paso 20.

### 4. Tutoriales con Driver.js

24. **Instalación y base.** `npm i driver.js` (versión 1.x) y su CSS. Crea `resources/js/Hooks/useTour.js` y `resources/js/tours/` con un archivo por pantalla (dashboard, equipos, jugadores, torneos, inscripciones, partidos, panel en vivo, noticias, invitaciones). Los pasos apuntan a atributos `data-tour="..."` (no a clases CSS). Configura el idioma en español (`nextBtnText: 'Siguiente'`, `prevBtnText: 'Anterior'`, `doneBtnText: 'Listo'`, `progressText: '{{current}} de {{total}}'`, `showProgress`). Respeta `prefers-reduced-motion` desactivando animaciones. Destruye el *tour* al desmontar el componente y al navegar con Inertia.
25. **Recordar lo ya visto.** Columna `tours_vistos` (json) en `users` y endpoint `POST /tours/{clave}/visto`. El tour de una pantalla se lanza **solo la primera vez** que el usuario la visita, y no mientras el wizard esté activo. Agrega en `Topbar.jsx` un botón de ayuda para repetir el tutorial de la pantalla actual y un enlace «Ver todos los tutoriales».
26. **Compatibilidad con modales de MUI.** Los pasos que abren un `Dialog` (crear equipo, crear invitación) deben abrirlo y esperar a que el elemento exista antes de resaltarlo; el *popover* de Driver.js debe quedar por encima del diálogo (ajusta `z-index`, MUI usa 1300). Verifica en pantallas de 360 px.
27. **Tutorial del portal público.** Un recorrido corto (3 pasos: elegir torneo y categoría, ver el marcador en vivo, activar notificaciones) que se muestra una vez, se puede cerrar y recuerda su estado en `localStorage` (sin sesión).

### 5. Notificaciones push

28. **Conectar el envío.** `EventoLigaPush::enviarALiga()` **no se llama desde ningún lado**, así que hoy nunca se envía una notificación. Llámala desde `EventoPartidoService` (junto a `event(new EventoPartidoEnVivo(...))`, cerca de la línea 218) para gol, autogol, tarjeta roja, inicio, entretiempo y fin, usando `DB::afterCommit`. El texto lleva equipos y marcador, el `tag` es por partido para reemplazar notificaciones anteriores, y evita duplicados si se corrige o elimina un evento.
29. **Configuración y documentación de VAPID.** Publica `config/webpush.php`, documenta `php artisan webpush:vapid`, agrega las variables (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `VITE_VAPID_PUBLIC_KEY`) a `.env.example` y explica que hace falta HTTPS y un worker de colas. Añade `public/manifest.webmanifest` y revisa el soporte en iOS (verifica los requisitos actuales de Apple para notificaciones web antes de documentarlos).
30. **Seguir equipos, no solo ligas.** Permite elegir «Toda la liga» o «Mi equipo» en el banner de notificaciones (columna `equipo_id` nullable en `push_dispositivo_liga`), y que el envío respete esa preferencia. Los dirigentes siguen automáticamente su equipo.
31. **Mantenimiento.** Elimina las suscripciones caducadas (respuestas 404 o 410 del servicio push) con un comando `push:limpiar` programado. Hay dos archivos distintos `NotificacionesLigaBanner.jsx` (`resources/js/` y `resources/js/Pages/Public/Partials/`): deja uno solo y corrige los *imports*. Pruebas con `Notification::fake()`.

### 6. Documentación y calidad

32. **Documentación al día.** Reemplaza `README.md` por el `README-ServidorLiga.md` entregado y complétalo con lo que implementes. Mueve `PROMT.md` (obsoleto: lista como pendiente lo que ya existe) y `GEMINI.md` a `docs/ia/`, corrigiendo el nombre y el contenido. Renombra `Pages/SuperAdmin/Config/Indes.jsx` a `Index.jsx`. Actualiza `docs/sistema-liga-manager.md`.
33. **Pruebas.** Hoy solo hay las de Breeze y una de fixture. Agrega: aislamiento entre ligas en cada controlador del panel, permisos de los módulos nuevos, `TenantScope` cerrado, bloqueo por suscripción vencida, comando de suscripciones, invitaciones (bloque 2), envío push (bloque 5) y progreso del wizard.
34. **Integración continua.** Workflow de GitHub Actions con `pint --test`, `composer test` y `npm run build`.
35. **Despliegue.** `docs/despliegue.md` con: variables de entorno, proceso de cola, Reverb y *scheduler* bajo Supervisor, HTTPS, copia de seguridad, creación del primer Super Admin con `superadmin:crear` y lista de verificación de salida.

## Entrega

Al terminar cada bloque, dime en pocas líneas qué cambiaste, qué pruebas pasaron y qué queda pendiente o requiere una decisión mía. No avances al siguiente bloque si las pruebas fallan. Si una decisión de producto no está clara (por ejemplo, si los Dirigentes cuentan en el límite de usuarios del plan), propón una opción y pregúntame antes de implementarla.
