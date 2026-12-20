<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\SuperAdmin\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        $tenant = Tenant::query()->findOrFail($request->user()->tenant_id);
        $estado = $tenant->onboarding_estado ?? [];

        if ($tenant->onboarding_completado_at) {
            return redirect()->route('tenant.torneos.index');
        }

        return Inertia::render('Tenant/Onboarding/Index', [
            'tenant' => [
                'id' => $tenant->id,
                'nombre' => $tenant->nombre,
                'slug' => $tenant->slug,
                'onboarding_estado' => [
                    'liga_creada' => (bool) ($estado['liga_creada'] ?? true),
                    'torneo_creado' => (bool) ($estado['torneo_creado'] ?? false),
                    'equipos_creados' => (bool) ($estado['equipos_creados'] ?? false),
                ],
            ],
            'rutas' => [
                'categorias' => route('tenant.categorias.index'),
                'torneos' => route('tenant.torneos.index'),
                'equipos' => route('tenant.equipos.index'),
            ],
        ]);
    }

    public function completar(Request $request): RedirectResponse
    {
        $tenant = Tenant::query()->findOrFail($request->user()->tenant_id);

        $tenant->update([
            'onboarding_completado_at' => now(),
        ]);

        return redirect()
            ->route('tenant.torneos.index')
            ->with('success', '¡Configuración inicial completada! Ya puedes administrar tu liga.');
    }
}
