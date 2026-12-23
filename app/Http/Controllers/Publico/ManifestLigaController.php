<?php

namespace App\Http\Controllers\Publico;

use App\Http\Controllers\Controller;
use App\Models\SuperAdmin\Tenant;

/** Datos para instalar el portal de una liga como aplicación en el teléfono. */
class ManifestLigaController extends Controller
{
    public function __invoke(Tenant $tenant)
    {
        abort_unless((bool) $tenant->activo, 404);

        $url = route('public.ligas.show', $tenant->slug, false);

        return response()->json([
            'id' => $url,
            'name' => $tenant->nombre,
            'short_name' => $tenant->nombre,
            'start_url' => $url,
            'scope' => $url,
            'display' => 'standalone',
            'background_color' => '#ffffff',
            'theme_color' => '#0f1b45',
            'icons' => [
                ['src' => '/images/icono-192.png', 'sizes' => '192x192', 'type' => 'image/png'],
                ['src' => '/images/icono-512.png', 'sizes' => '512x512', 'type' => 'image/png'],
            ],
        ], 200, ['Content-Type' => 'application/manifest+json']);
    }
}
