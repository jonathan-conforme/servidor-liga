# GEMINI.md

Este archivo proporciona directrices y contexto de arquitectura a **Gemini** (Gemini CLI / Gemini Code Assist) y colaboradores al trabajar en **Liga Manager** (`servidor-liga`).

## Qué es

Plataforma SaaS multi-tenant para gestión de ligas y torneos deportivos.
- **Backend:** Laravel (PHP 8.2+), arquitectura por capas (`FormRequest` → `Controller` → `Service` → `Model`), multi-tenant aislado mediante `tenant_id`.
- **Frontend:** Inertia.js v2 + React 18 + Material UI v9 (`@mui/material`) + Tailwind CSS + Vite 7.
- **Idioma:** Todo el código de dominio (modelos, tablas, columnas, rutas, métodos de servicio y mensajes flash) se escribe en **español** (`equipos`, `director_tecnico`, `escudo`, `activo`).

## Comandos

```bash
# Instalación inicial
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan storage:link          # Obligatorio para servir escudos desde /storage/...

# Base de datos
php artisan migrate               # Ejecuta migraciones pendientes
php artisan migrate:fresh --seed  # Reinicia tablas y carga datos de prueba

# Desarrollo
composer run dev                  # Levanta Laravel + Queue + Vite (concurrently)
php artisan serve                 # Solo servidor PHP ([http://127.0.0.1:8000](http://127.0.0.1:8000))
npm run dev                       # Solo Vite HMR

# Utilidades y Build
npm run build                     # Compila bundle React/Inertia para producción
php artisan route:list            # Verifica rutas y nombres (tenant.*)
php artisan optimize:clear        # Limpia caché de config, rutas y vistas