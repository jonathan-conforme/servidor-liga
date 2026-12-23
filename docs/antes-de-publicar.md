# Antes de publicar: léelo completo

Guía para pasar Liga Manager de tu computadora a un servidor con dominio y HTTPS. En los ejemplos, cambia `tudominio.com` por el tuyo.

> Esta configuración de servidor todavía **no se ha probado**. Pruébala primero sin clientes.

## 0. Antes de tocar el servidor
- [ ] Los cambios están en `main`. Las notificaciones push y el portal instalable están en `feature/limites-plan-gratis`: pásalos cuando los hayas probado.
- [ ] Ejecutaste `npm install` y subiste el `package-lock.json` actualizado (se agregó Chart.js).
- [ ] Probaste el flujo completo: registro, torneo, categorías, equipos, jugadores, partidos, resultados, tabla y portal en el celular.
- [ ] Revisaste los pendientes de la sección 9.

## 1. Qué servidor necesitas
Un **VPS** (o un servicio que permita procesos permanentes). Un hosting compartido normalmente no puede mantener Reverb ni el worker de colas.

Necesitas: PHP (la versión que pide `composer.json`), Composer, Node.js, MySQL, Nginx, Supervisor y un certificado SSL (por ejemplo Let's Encrypt con `certbot`).

## 2. El `.env` de producción
No copies el `.env` de tu computadora. Crea uno nuevo a partir de `.env.example` y cambia:

```
APP_NAME="Tu Liga"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://tudominio.com
LOG_LEVEL=error

DB_DATABASE=ligas
DB_USERNAME=usuario_de_la_app      # no uses root
DB_PASSWORD=una-clave-larga

SESSION_SECURE_COOKIE=true
QUEUE_CONNECTION=database
BROADCAST_CONNECTION=reverb
```

**Clave de la aplicación:** `.env.example` trae una `APP_KEY` que está publicada en el repositorio. Genera la tuya con `php artisan key:generate` y no vuelvas a cambiarla. Quita además esa clave de `.env.example`.

**Correo** (el registro envía un código): usa un servicio real, no Mailtrap.
```
MAIL_HOST=...
MAIL_PORT=587
MAIL_USERNAME=...
MAIL_PASSWORD=...
MAIL_FROM_ADDRESS="no-responder@tudominio.com"
```

**Login con Google**, si lo usas: registra la URL de retorno con `https://tudominio.com` en la consola de Google.

## 3. Reverb (marcador en tiempo real)
Hay dos direcciones distintas: la que usa **Laravel** dentro del servidor y la que usa el **navegador**.

```
REVERB_APP_ID=...
REVERB_APP_KEY=...        # valores largos y aleatorios, propios
REVERB_APP_SECRET=...

# Laravel -> Reverb (dentro del servidor)
REVERB_HOST=127.0.0.1
REVERB_PORT=8080
REVERB_SCHEME=http
REVERB_SERVER_HOST=127.0.0.1
REVERB_SERVER_PORT=8080

# Navegador -> Reverb (público, por HTTPS)
VITE_REVERB_APP_KEY="${REVERB_APP_KEY}"
VITE_REVERB_HOST=tudominio.com
VITE_REVERB_PORT=443
VITE_REVERB_SCHEME=https
```

Las variables `VITE_` se graban al compilar: **si cambias una, vuelve a ejecutar `npm run build`**.

En Nginx, dentro del `server` con HTTPS, reenvía las conexiones a Reverb:
```
location /app {
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "Upgrade";
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_pass http://127.0.0.1:8080;
}
```
No abras el puerto 8080 en el firewall.

## 4. HTTPS
- El dominio debe apuntar al servidor y Nginx servir la carpeta `public/` (nunca la raíz del proyecto).
- Redirige todo `http` a `https`. Sin HTTPS no hay notificaciones push ni instalación como app.
- Si pones un proxy o balanceador en **otra** máquina delante del servidor, ajusta `trustProxies` en `bootstrap/app.php` (hoy solo confía en `127.0.0.1`).
- `vite.config.js` tiene tu IP local en `server.hmr.host`. Solo afecta a `npm run dev`, no a producción.

## 5. Notificaciones push
```
VAPID_SUBJECT=mailto:tu-correo@tudominio.com
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VITE_VAPID_PUBLIC_KEY="${VAPID_PUBLIC_KEY}"
```
Ejecuta `php artisan webpush:vapid` **una sola vez**, antes de compilar. Guarda las claves: si cambian, todos los suscritos dejan de recibir avisos.

Quienes aceptaron alertas en el túnel de pruebas deben aceptarlas de nuevo en el dominio real.

## 6. Primer despliegue
```
git clone <tu-repositorio> && cd servidor-liga
composer install --no-dev --optimize-autoloader
# crea el .env (secciones 2, 3 y 5)
php artisan key:generate
php artisan webpush:vapid
npm ci
npm run build
php artisan migrate --force
php artisan db:seed --force    # SOLO la primera vez
php artisan storage:link
php artisan optimize
```
Antes de `db:seed` define `SUPERADMIN_EMAIL` y `SUPERADMIN_PASSWORD` (12 caracteres o más). Después, quita la contraseña del `.env`. No repitas el seeder: duplica los planes.

El usuario del servidor web necesita escribir en `storage/` y `bootstrap/cache/`.

## 7. Procesos que deben quedar encendidos
**Supervisor** (los reinicia si se caen):
```
[program:liga-queue]
command=php /var/www/servidor-liga/artisan queue:work --tries=3 --max-time=3600
autostart=true
autorestart=true
user=www-data

[program:liga-reverb]
command=php /var/www/servidor-liga/artisan reverb:start
autostart=true
autorestart=true
user=www-data
```

**Cron** (vence suscripciones y cierra partidos abandonados):
```
* * * * * cd /var/www/servidor-liga && php artisan schedule:run >> /dev/null 2>&1
```

## 8. Cada vez que actualices
```
php artisan down
git pull
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan optimize
php artisan queue:restart
php artisan reverb:restart
php artisan up
```
Haz un respaldo de la base de datos antes, y programa uno diario. Respalda también `storage/app` (logos y fotos).

## 9. Pendientes conocidos
- Anular un pago no descuenta los días; volver a `PAGADO` los suma otra vez.
- Eliminar una inscripción no hace nada.
- La campana se ve activa aunque el registro del push haya fallado.
- En Brave hay que activar los servicios de Google para mensajería push.
- En iPhone las push requieren instalar el portal; no se ha probado.
- El QR de la liga depende de un servicio externo (`api.qrserver.com`).
- Publica términos y política de privacidad: se guardan cédulas y fechas de nacimiento, posiblemente de menores. Conviene revisarlo con un abogado.

## 10. Comprobación final
- [ ] `https://tudominio.com` abre con candado y una ruta inventada no muestra detalles técnicos.
- [ ] Llega el correo con el código de registro.
- [ ] Un gol cambia el marcador en otro teléfono sin recargar (Reverb).
- [ ] Llega la notificación con la app cerrada (cola y VAPID).
- [ ] Se ven los logos subidos (`storage:link`).
- [ ] `php artisan schedule:list` muestra las tareas y el cron está activo.
- [ ] Hiciste y **restauraste** un respaldo de prueba.
