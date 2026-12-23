<!DOCTYPE html>
<html lang="es" translate="no" class="notranslate">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="google" content="notranslate">
        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        {{-- Permite instalar el portal de la liga como app, con su icono en las notificaciones --}}
        @if (request()->routeIs('public.ligas.show'))
            <link rel="manifest" href="{{ route('public.ligas.manifest', request()->route('tenant'), false) }}">
            <link rel="apple-touch-icon" href="/images/icono-192.png">
            <meta name="theme-color" content="#0f1b45">
        @endif

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700,800&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
